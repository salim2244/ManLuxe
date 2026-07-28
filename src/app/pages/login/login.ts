import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Auth } from '../../services/auth';
import { ToastService } from '../../components/toast/toast.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {
  auth    = inject(Auth);
  router  = inject(Router);
  toaster = inject(ToastService);

  email        = '';
  password     = '';
  showPassword = false;
  loading      = false;
  error        = '';

  submit() {
    this.error = '';
    if (!this.email || !this.password) {
      this.error = 'Please fill in all fields.';
      return;
    }
    this.loading = true;
    this.auth.login({ email: this.email, password: this.password }).subscribe({
      next: (res) => {
  this.loading = false;

  console.log('Role:', this.auth.role());
  console.log('Is Admin:', this.auth.isAdmin());

  this.toaster.success('Welcome back!', 'Good to see you again.');

  if (this.auth.isAdmin()) {
    console.log('Navigating to admin');
    this.router.navigateByUrl('/admin');
  } else {
    console.log('Navigating to home');
    this.router.navigateByUrl('/');
  }
},
      error: (err: any) => {
        this.loading = false;
        this.error = err.error?.message || 'Invalid email or password.';
        this.toaster.error('Login failed', this.error);
      }
    });
  }
}
