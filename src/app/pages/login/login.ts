import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Auth } from '../../services/auth';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {
  auth = inject(Auth);
  router = inject(Router);

  email = '';
  password = '';
  showPassword = false;
  error = '';
  loading = false;

  submit() {
    this.error = '';
    if (!this.email || !this.password) {
      this.error = 'Please fill in all fields.';
      return;
    }
    this.loading = true;
    setTimeout(() => {
      const ok = this.auth.login(this.email, this.password);
      this.loading = false;
      if (ok) {
        this.router.navigate(['/']);
      } else {
        this.error = 'Invalid email or password.';
      }
    }, 700);
  }
}
