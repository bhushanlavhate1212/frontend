import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent {
  email = '';
  password = '';
  error: string | null = null;
  loading = false;

  constructor(private router: Router) {}

  onSubmit(): void {
    if (!this.email || !this.password) {
      this.error = 'Please fill in all fields.';
      return;
    }

    this.loading = true;
    this.error = null;

    // Simulate authentication
    setTimeout(() => {
      this.loading = false;
      if (this.email === 'bhushan@example.com' && this.password === 'password') {
        this.router.navigate(['/users']);
      } else {
        this.error = 'Invalid credentials. Hint: use bhushan@example.com / password';
      }
    }, 1000);
  }
}
