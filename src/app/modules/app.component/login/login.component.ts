import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
import { ApiService } from '../../../services/api.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent implements OnInit {
  isSignUpMode = false;

  // Form Fields
  firstName = '';
  lastName = '';
  email = '';
  mobile = '';
  password = '';
  role = 'User';

  error: string | null = null;
  successMessage: string | null = null;
  loading = false;

  constructor(
    private apiService: ApiService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    // Listen to query params to set mode dynamically
    this.route.queryParams.subscribe(params => {
      this.isSignUpMode = params['mode'] === 'signup';
      this.error = null;
      this.successMessage = null;
    });
  }

  toggleMode(mode: 'signin' | 'signup'): void {
    this.isSignUpMode = mode === 'signup';
    this.error = null;
    this.successMessage = null;
    // Update query params without reloading
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { mode },
      queryParamsHandling: 'merge'
    });
  }

  onSubmit(): void {
    this.error = null;
    this.successMessage = null;

    if (this.isSignUpMode) {
      if (!this.firstName || !this.lastName || !this.email || !this.mobile || !this.password) {
        this.error = 'All fields are required for registration.';
        return;
      }

      this.loading = true;
      const signupData = {
        firstName: this.firstName,
        lastName: this.lastName,
        email: this.email,
        mobile: this.mobile,
        password: this.password,
        role: this.role
      };

      this.apiService.signup(signupData).subscribe({
        next: (res: any) => {
          if (res.success) {
            this.successMessage = 'Account created successfully! Logging you in...';
            // Auto sign-in
            this.apiService.signin({ email: this.email, password: this.password }).subscribe({
              next: (loginRes: any) => {
                this.loading = false;
                if (loginRes.success) {
                  this.apiService.setCurrentUser(loginRes.data);
                  this.router.navigate(['/users']);
                } else {
                  this.error = 'Registration succeeded, but auto-login failed. Please sign in manually.';
                  this.isSignUpMode = false;
                }
              },
              error: (err: any) => {
                this.loading = false;
                this.error = err.error?.message || 'Registration succeeded, but auto-login failed. Please sign in manually.';
                this.isSignUpMode = false;
              }
            });
          } else {
            this.loading = false;
            this.error = res.message || 'Registration failed.';
          }
        },
        error: (err: any) => {
          this.loading = false;
          this.error = err.error?.message || 'An error occurred during registration. Please try again.';
        }
      });
    } else {
      if (!this.email || !this.password) {
        this.error = 'Email and password are required.';
        return;
      }

      this.loading = true;
      this.apiService.signin({ email: this.email, password: this.password }).subscribe({
        next: (res: any) => {
          this.loading = false;
          if (res.success) {
            this.apiService.setCurrentUser(res.data);
            this.router.navigate(['/users']);
          } else {
            this.error = res.message || 'Invalid credentials.';
          }
        },
        error: (err: any) => {
          this.loading = false;
          this.error = err.error?.message || 'Invalid email or password.';
        }
      });
    }
  }
}
