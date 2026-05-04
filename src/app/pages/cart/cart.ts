import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Cart as CartService } from '../../services/cart';
import { Header } from '../../components/header/header';
import { Footer } from '../../components/footer/footer';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, RouterLink, Header, Footer],
  templateUrl: './cart.html',
  styleUrl: './cart.css'
})
export class CartPage {
  cartService = inject(CartService);

  get items() { return this.cartService.items(); }
  get total() { return this.cartService.totalPrice(); }
  get count() { return this.cartService.totalItems(); }

  updateQty(id: string, qty: number) {
    this.cartService.updateQty(id, qty);
  }

  remove(id: string) {
    this.cartService.remove(id);
  }
}
