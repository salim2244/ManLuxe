import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Auth } from '../../services/auth';

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './signup.html',
  styleUrl: './signup.css'
})
export class Signup {
  auth = inject(Auth);
  router = inject(Router);

  name = '';
  email = '';
  password = '';
  confirmPassword = '';
  showPassword = false;
  agreeTerms = false;
  error = '';
  loading = false;

  perks = [
    { icon: '🎁', text: 'Exclusive member discounts & early access' },
    { icon: '🚚', text: 'Free shipping on your first order' },
    { icon: '❤️', text: 'Save favourites to your wishlist' },
    { icon: '📦', text: 'Easy order tracking & returns' },
  ];

  submit() {
    this.error = '';
    if (!this.name.trim()) { this.error = 'Please enter your name.'; return; }
    if (!this.email) { this.error = 'Please enter your email.'; return; }
    if (this.password.length < 6) { this.error = 'Password must be at least 6 characters.'; return; }
    if (this.password !== this.confirmPassword) { this.error = 'Passwords do not match.'; return; }
    if (!this.agreeTerms) { this.error = 'Please agree to the terms.'; return; }

    this.loading = true;
    setTimeout(() => {
      const ok = this.auth.signup(this.name, this.email, this.password);
      this.loading = false;
      if (ok) {
        this.router.navigate(['/']);
      } else {
        this.error = 'Something went wrong. Please try again.';
      }
    }, 700);
  }
}
