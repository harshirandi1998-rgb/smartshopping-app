import { Component } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

interface LoginApiResponse {
  message: string;
  user: {
    user_id: number;
    full_name: string;
    email: string;
    phone: string | null;
    budget_limit: number;
    created_at?: string;
  };
}

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {

  loginForm: FormGroup;
  showPassword = false;
  isSubmitting = false;
  errorMessage = '';

  private readonly apiUrl = 'http://localhost:3000/api/auth/login';

  constructor(
    private fb: FormBuilder,
    private http: HttpClient,
    private router: Router
  ) {
    this.loginForm = this.fb.group({
      email: ['', [
        Validators.required,
        Validators.email
      ]],
      password: ['', [
        Validators.required,
        Validators.minLength(6)
      ]],
      rememberMe: [false]
    });
  }

  togglePassword(): void {
    this.showPassword = !this.showPassword;
  }

  onLogin(): void {
    this.errorMessage = '';

    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    const { email, password, rememberMe } = this.loginForm.value;
    this.isSubmitting = true;

    this.http.post<LoginApiResponse>(this.apiUrl, { email, password }).subscribe({
      next: (res) => {
        this.isSubmitting = false;

        const storage = rememberMe ? localStorage : sessionStorage;
        storage.setItem('smart_shopping_user', JSON.stringify(res.user));
        localStorage.setItem('smart_shopping_user', JSON.stringify(res.user));

        this.router.navigate(['/home']);
      },
      error: (err) => {
        this.isSubmitting = false;
        this.errorMessage =
          err?.error?.message || 'Login failed. Please check your email and password.';
      }
    });
  }

}