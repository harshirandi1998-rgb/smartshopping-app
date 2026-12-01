
import { ChangeDetectorRef } from '@angular/core';
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Router, RouterLink } from '@angular/router';

interface User {
  user_id: number;
  full_name: string;
  email: string;
  phone: string | null;
}

interface ProfileResponse {
  user_id: number;
  full_name: string;
  email: string;
  phone: string | null;
  city: string | null;
  address: string | null;
  postal_code: string | null;
}

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './profile.html',
  styleUrl: './profile.css'
})
export class Profile implements OnInit {

  private readonly apiUrl = 'http://localhost:3000/api/profile';

  userId!: number;

  isEditing = true;
  isLoading = true;
  isSaving = false;

  profile = {
    fullName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    postalCode: ''
  };

  originalProfile = { ...this.profile };

  currentPassword = '';
  newPassword = '';
  confirmPassword = '';

  constructor(
    private http: HttpClient,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadProfile();
  }

  loadProfile(): void {
    const storedUser =
      localStorage.getItem('smart_shopping_user') ||
      sessionStorage.getItem('smart_shopping_user');

    if (!storedUser) {
      alert('Please log in to view your profile.');
      this.router.navigate(['/login']);
      return;
    }

    try {
      const user: User = JSON.parse(storedUser);
      this.userId = user.user_id;

      if (!this.userId) {
        throw new Error('User ID not found');
      }

      this.http.get<ProfileResponse>(
        `${this.apiUrl}/${this.userId}`
      ).subscribe({
        next: (res) => {
          this.profile = {
            fullName: res.full_name || '',
            email: res.email || '',
            phone: res.phone || '',
            address: res.address || '',
            city: res.city || '',
            postalCode: res.postal_code || ''
          };

          this.originalProfile = { ...this.profile };
          this.isLoading = false;

          this.cdr.detectChanges();
        },
        error: (err) => {
          this.isLoading = false;
          console.error('Profile loading failed:', err);
          alert(err?.error?.message || 'Unable to load your profile.');
        }
      });

    } catch (error) {
      console.error('Invalid login information:', error);
      this.router.navigate(['/login']);
    }
  }

  editProfile(): void {
    this.originalProfile = { ...this.profile };
    this.isEditing = true;
  }

  saveProfile(): void {
    if (
      !this.profile.fullName.trim() ||
      !this.profile.email.trim()
    ) {
      alert('Please enter your name and email address.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.profile.email)) {
      alert('Please enter a valid email address.');
      return;
    }

    this.isSaving = true;

    const data = {
      full_name: this.profile.fullName,
      email: this.profile.email,
      phone: this.profile.phone,
      city: this.profile.city,
      address: this.profile.address,
      postal_code: this.profile.postalCode
    };

    this.http.put(
      `${this.apiUrl}/${this.userId}`,
      data
    ).subscribe({
      next: () => {
        this.originalProfile = { ...this.profile };
        this.isEditing = false;
        this.isSaving = false;

        // Update the stored login details
        const storage = localStorage.getItem('smart_shopping_user')
          ? localStorage
          : sessionStorage;

        const storedUser = storage.getItem('smart_shopping_user');

        if (storedUser) {
          const user = JSON.parse(storedUser);

          user.full_name = this.profile.fullName;
          user.email = this.profile.email;
          user.phone = this.profile.phone;

          storage.setItem(
            'smart_shopping_user',
            JSON.stringify(user)
          );
        }

        alert('Profile updated successfully!');
      },
      error: (err) => {
        this.isSaving = false;
        console.error('Profile update failed:', err);

        alert(
          err?.error?.message || 'Unable to update your profile.'
        );
      }
    });
  }

  cancelEdit(): void {
    this.profile = { ...this.originalProfile };
    this.isEditing = false;
  }

  changePassword(): void {
    if (
      !this.currentPassword ||
      !this.newPassword ||
      !this.confirmPassword
    ) {
      alert('Please complete all password fields.');
      return;
    }

    if (this.newPassword.length < 6) {
      alert('New password must contain at least 6 characters.');
      return;
    }

    if (this.newPassword !== this.confirmPassword) {
      alert('New passwords do not match.');
      return;
    }

    this.http.post(
      `${this.apiUrl}/${this.userId}/change-password`,
      {
        current_password: this.currentPassword,
        new_password: this.newPassword
      }
    ).subscribe({
      next: (res: any) => {
        alert(res.message);

        this.currentPassword = '';
        this.newPassword = '';
        this.confirmPassword = '';
      },
      error: (err) => {
        alert(
          err?.error?.message || 'Unable to change password.'
        );
      }
    });
  }

  logout(): void {
    if (confirm('Are you sure you want to log out?')) {
      localStorage.removeItem('smart_shopping_user');
      sessionStorage.removeItem('smart_shopping_user');
      this.router.navigate(['/login']);
    }
  }
}