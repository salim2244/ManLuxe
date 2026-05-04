import { Component, EventEmitter, Output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Auth } from '../../services/auth';

@Component({
  selector: 'app-auth-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './auth-modal.html',
  styleUrl: './auth-modal.css'
})
export class AuthModal {
  @Output() close = new EventEmitter<void>();

  auth = inject(Auth);

  isLogin = true;
  name = '';
  email = '';
  password = '';
  showPassword = false;
  error = '';
  loading = false;

  submit() {
    this.error = '';
    this.loading = true;

    setTimeout(() => {
      let ok: boolean;
      if (this.isLogin) {
        ok = this.auth.login(this.email, this.password);
        if (!ok) this.error = 'Invalid email or password.';
      } else {
        if (!this.name.trim()) { this.error = 'Please enter your name.'; this.loading = false; return; }
        ok = this.auth.signup(this.name, this.email, this.password);
        if (!ok) this.error = 'Please fill all fields.';
      }
      this.loading = false;
      if (ok) this.close.emit();
    }, 600);
  }

  switchMode() {
    this.isLogin = !this.isLogin;
    this.error = '';
    this.name = '';
    this.email = '';
    this.password = '';
  }
}
