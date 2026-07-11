import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { UsersService, User } from './users.service';

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './users.component.html',
  styleUrl: './users.component.css'
})
export class UsersComponent implements OnInit {
  users: User[] = [];
  filteredUsers: User[] = [];
  loading = true;
  error: string | null = null;

  // Search and filter state
  searchQuery = '';
  selectedRole = '';

  // Stats
  totalUsers = 0;
  activeUsers = 0;
  adminUsers = 0;

  constructor(
    private usersService: UsersService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    console.log('loadUsers() called');
    this.loading = true;
    this.error = null;
    this.cdr.detectChanges();

    this.usersService.getUsers().subscribe({
      next: (response) => {
        console.log('getUsers response received:', response);
        if (response.success && Array.isArray(response.data)) {
          this.users = response.data;
          this.filteredUsers = [...this.users];
          this.calculateStats();
          console.log('Calculated stats. totalUsers:', this.totalUsers);
        } else {
          this.error = response.message || 'Failed to fetch users.';
          console.error('API responded with failure:', response);
        }
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error fetching users:', err);
        this.error = 'Could not connect to the backend server. Please verify the API is running.';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  calculateStats(): void {
    this.totalUsers = this.users.length;
    this.activeUsers = this.users.filter(u => u.is_active).length;
    this.adminUsers = this.users.filter(u => u.role?.toLowerCase() === 'admin').length;
  }

  applyFilters(): void {
    this.filteredUsers = this.users.filter(user => {
      const fullName = `${user.first_name || ''} ${user.last_name || ''}`.toLowerCase();
      const matchesSearch = 
        fullName.includes(this.searchQuery.toLowerCase()) ||
        (user.email || '').toLowerCase().includes(this.searchQuery.toLowerCase()) ||
        (user.mobile || '').includes(this.searchQuery);
      
      const matchesRole = 
        !this.selectedRole || 
        (user.role || '').toLowerCase() === this.selectedRole.toLowerCase();

      return matchesSearch && matchesRole;
    });
    this.cdr.detectChanges();
  }

  getUserInitials(user: User): string {
    const first = user.first_name ? user.first_name.charAt(0) : '';
    const last = user.last_name ? user.last_name.charAt(0) : '';
    return (first + last).toUpperCase() || 'U';
  }

  formatDate(dateStr: string): string {
    if (!dateStr) return '-';
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      });
    } catch {
      return dateStr;
    }
  }
}
