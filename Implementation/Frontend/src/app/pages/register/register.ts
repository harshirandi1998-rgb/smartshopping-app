import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Router, RouterLink } from '@angular/router';

interface RegisterApiResponse {
  message: string;
  user: {
    user_id: number;
    full_name: string;
    email: string;
    phone: string | null;
    budget_limit: number;
  };
}

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrl: './register.css'
})
export class Register {

  fullName = '';
  email = '';
  phone = '';
  password = '';
  confirmPassword = '';

  showPassword = false;
  showConfirmPassword = false;
  isSubmitting = false;
  errorMessage = '';

  private readonly registerUrl = 'http://localhost:3000/api/auth/register';

  constructor(
    private http: HttpClient,
    private router: Router
  ) {}

  register(): void {
    this.errorMessage = '';

    if (
      !this.fullName.trim() ||
      !this.email.trim() ||
      !this.phone.trim() ||
      !this.password ||
      !this.confirmPassword
    ) {
      this.errorMessage = 'Please complete all fields.';
      return;
    }

    if (!this.email.includes('@')) {
      this.errorMessage = 'Please enter a valid email address.';
      return;
    }

    if (this.password.length < 6) {
      this.errorMessage = 'Password must contain at least 6 characters.';
      return;
    }

    if (this.password !== this.confirmPassword) {
      this.errorMessage = 'Passwords do not match.';
      return;
    }

    this.isSubmitting = true;

    this.http
      .post<RegisterApiResponse>(this.registerUrl, {
        full_name: this.fullName.trim(),
        email: this.email.trim().toLowerCase(),
        phone: this.phone.trim(),
        password: this.password
      })
      .subscribe({
        next: (res) => {
          this.isSubmitting = false;
          localStorage.setItem('smart_shopping_user', JSON.stringify(res.user));
          alert('Registration successful!');
          this.router.navigate(['/home']);
        },
        error: (err) => {
          this.isSubmitting = false;
          this.errorMessage =
            err?.error?.message || 'Registration failed. Please try again.';
        }
      });
  }
}