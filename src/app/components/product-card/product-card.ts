import { Component, Input, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Product } from '../../models/product';
import { Auth } from '../../services/auth';

@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './product-card.html',
  styleUrl: './product-card.css'
})
export class ProductCard {
  @Input() product!: Product;

  private router = inject(Router);
  private auth = inject(Auth);

  get discount(): number {
    if (!this.product.originalPrice) return 0;
    return Math.round((1 - this.product.price / this.product.originalPrice) * 100);
  }

  get isWishlisted(): boolean {
    return this.auth.isWishlisted(this.product.id);
  }

  openDetails() {
    this.router.navigate(['/product', this.product.id]);
  }

  /** Quick Add navigates to product details so the user can pick size & color */
  quickAdd(event: Event) {
    event.stopPropagation();
    this.router.navigate(['/product', this.product.id]);
  }

  toggleWishlist(event: Event) {
    event.stopPropagation();
    this.auth.toggleWishlist(this.product.id);
  }

  get stars(): number[] {
    return Array.from({ length: 5 }, (_, i) => i + 1);
  }
}
