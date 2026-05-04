import { Injectable, signal, computed } from '@angular/core';
import { CartItem } from '../models/cart-item';

@Injectable({ providedIn: 'root' })
export class Cart {
  private _items = signal<CartItem[]>([]);

  readonly items = this._items.asReadonly();
  readonly totalItems = computed(() => this._items().reduce((t, i) => t + i.quantity, 0));
  readonly totalPrice = computed(() => this._items().reduce((t, i) => t + i.price * i.quantity, 0));

  add(product: any, size?: string, color?: string): void {
    const key = `${product.id}-${size}-${color}`;
    const current = this._items();
    const found = current.find(i => i.id === key);
    if (found) {
      this._items.set(current.map(i => i.id === key ? { ...i, quantity: i.quantity + 1 } : i));
    } else {
      this._items.set([...current, {
        id: key,
        name: product.name,
        brand: product.brand,
        price: product.price,
        image: product.image,
        quantity: 1,
        size,
        color
      }]);
    }
    this.save();
  }

  remove(id: string): void {
    this._items.set(this._items().filter(i => i.id !== id));
    this.save();
  }

  updateQty(id: string, qty: number): void {
    if (qty < 1) { this.remove(id); return; }
    this._items.set(this._items().map(i => i.id === id ? { ...i, quantity: qty } : i));
    this.save();
  }

  clear(): void {
    this._items.set([]);
    localStorage.removeItem('cart');
  }

  private save(): void {
    localStorage.setItem('cart', JSON.stringify(this._items()));
  }

  constructor() {
    const saved = localStorage.getItem('cart');
    if (saved) this._items.set(JSON.parse(saved));
  }
}
