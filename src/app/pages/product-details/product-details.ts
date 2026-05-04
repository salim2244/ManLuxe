import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Product } from '../../models/product';
import { mockProducts } from '../../data/mock-products';
import { Cart } from '../../services/cart';
import { Auth } from '../../services/auth';
import { Header } from '../../components/header/header';
import { Footer } from '../../components/footer/footer';
import { ProductCard } from '../../components/product-card/product-card';
import { CartItem } from '../../models/cart-item';

@Component({
  selector: 'app-product-details',
  standalone: true,
  imports: [CommonModule, RouterLink, Header, Footer, ProductCard],
  templateUrl: './product-details.html',
  styleUrl: './product-details.css'
})
export class ProductDetails implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  cart = inject(Cart);
  auth = inject(Auth);

  product: Product | null = null;
  selectedSize = '';
  selectedColor = '';
  activeImage = 0;
  sizeError = false;
  colorError = false;
  activeTab: 'description' | 'details' | 'reviews' = 'description';

  get images(): string[] {
    return this.product ? [this.product.image, this.product.image, this.product.image] : [];
  }

  get discount(): number {
    if (!this.product?.originalPrice) return 0;
    return Math.round((1 - this.product.price / this.product.originalPrice) * 100);
  }

  /** The cart key for the currently selected size+color combo */
  get cartKey(): string {
    return `${this.product?.id}-${this.selectedSize}-${this.selectedColor}`;
  }

  /** The cart item for the current size+color selection, or null */
  get cartItem(): CartItem | null {
    if (!this.selectedSize || !this.selectedColor) return null;
    return this.cart.items().find(i => i.id === this.cartKey) ?? null;
  }

  /** True only when BOTH size and color are selected AND that exact combo is in cart */
  get isInCart(): boolean {
    return this.cartItem !== null;
  }

  get isWishlisted(): boolean {
    return this.product ? this.auth.isWishlisted(this.product.id) : false;
  }

  get relatedProducts(): Product[] {
    if (!this.product) return [];
    return mockProducts
      .filter(p => p.id !== this.product!.id && p.category === this.product!.category)
      .slice(0, 4);
  }

  get stars(): number[] {
    return Array.from({ length: 5 }, (_, i) => i + 1);
  }

  ngOnInit() {
    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      this.product = mockProducts.find(p => p.id === id) ?? null;
      if (!this.product) {
        this.router.navigate(['/']);
        return;
      }
      this.selectedSize = '';
      this.selectedColor = '';
      this.activeImage = 0;
    });
  }

  selectSize(size: string) {
    this.selectedSize = size;
    this.sizeError = false;
  }

  selectColor(color: string) {
    this.selectedColor = color;
    this.colorError = false;
  }

  addToCart() {
    if (!this.selectedSize) { this.sizeError = true; return; }
    if (!this.selectedColor) { this.colorError = true; return; }
    this.cart.add(this.product, this.selectedSize, this.selectedColor);
  }

  goToCart() {
    this.router.navigate(['/cart']);
  }

  toggleWishlist() {
    if (this.product) this.auth.toggleWishlist(this.product.id);
  }
}
