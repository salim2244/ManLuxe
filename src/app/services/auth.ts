import { Injectable, signal } from '@angular/core';
import { User } from '../models/user';

@Injectable({ providedIn: 'root' })
export class Auth {
  private _user = signal<User | null>(null);
  readonly user = this._user.asReadonly();

  get isLoggedIn(): boolean {
    return this._user() !== null;
  }

  login(email: string, password: string): boolean {
    // Mock auth — accept any non-empty credentials
    if (!email || !password) return false;
    const user: User = {
      id: crypto.randomUUID(),
      name: email.split('@')[0],
      email,
      wishlist: [],
      createdAt: new Date()
    };
    this._user.set(user);
    localStorage.setItem('user', JSON.stringify(user));
    return true;
  }

  signup(name: string, email: string, password: string): boolean {
    if (!name || !email || !password) return false;
    const user: User = {
      id: crypto.randomUUID(),
      name,
      email,
      wishlist: [],
      createdAt: new Date()
    };
    this._user.set(user);
    localStorage.setItem('user', JSON.stringify(user));
    return true;
  }

  logout(): void {
    this._user.set(null);
    localStorage.removeItem('user');
  }

  toggleWishlist(productId: string): void {
    const u = this._user();
    if (!u) return;
    const idx = u.wishlist.indexOf(productId);
    const updated = { ...u, wishlist: idx === -1 ? [...u.wishlist, productId] : u.wishlist.filter(id => id !== productId) };
    this._user.set(updated);
    localStorage.setItem('user', JSON.stringify(updated));
  }

  isWishlisted(productId: string): boolean {
    return this._user()?.wishlist.includes(productId) ?? false;
  }

  constructor() {
    const saved = localStorage.getItem('user');
    if (saved) this._user.set(JSON.parse(saved));
  }
}
