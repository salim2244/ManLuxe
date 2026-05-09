import { Injectable, signal, computed } from '@angular/core';
import { Product } from '../models/product';
import { mockProducts } from '../data/mock-products';

@Injectable({ providedIn: 'root' })
export class AdminProductService {
  private _products = signal<Product[]>([...mockProducts]);

  readonly products = this._products.asReadonly();
  readonly totalProducts = computed(() => this._products().length);
  readonly inStockCount = computed(() => this._products().filter(p => p.inStock).length);
  readonly outOfStockCount = computed(() => this._products().filter(p => !p.inStock).length);

  add(product: Omit<Product, 'id'>): void {
    const newProduct: Product = { ...product, id: 'p-' + Date.now() };
    this._products.update(list => [newProduct, ...list]);
  }

  update(id: string, changes: Partial<Product>): void {
    this._products.update(list => list.map(p => p.id === id ? { ...p, ...changes } : p));
  }

  delete(id: string): void {
    this._products.update(list => list.filter(p => p.id !== id));
  }

  getById(id: string): Product | undefined {
    return this._products().find(p => p.id === id);
  }

  toggleStock(id: string): void {
    this._products.update(list => list.map(p => p.id === id ? { ...p, inStock: !p.inStock } : p));
  }
}
