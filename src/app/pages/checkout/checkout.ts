import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Cart } from '../../services/cart';
import { Auth } from '../../services/auth';
import { Header } from '../../components/header/header';
import { Footer } from '../../components/footer/footer';

type Step = 'address' | 'payment' | 'review';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, Header, Footer],
  templateUrl: './checkout.html',
  styleUrl: './checkout.css'
})
export class Checkout {
  cartService = inject(Cart);
  auth = inject(Auth);
  router = inject(Router);

  step: Step = 'address';
  orderPlaced = false;
  orderNumber = '';

  // Address form
  address = {
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    line1: '',
    line2: '',
    city: '',
    state: '',
    pincode: '',
  };

  // Payment
  paymentMethod: 'card' | 'upi' | 'cod' = 'card';
  card = { number: '', name: '', expiry: '', cvv: '' };
  upiId = '';

  couponCode = '';
  couponApplied = false;
  couponDiscount = 0;
  couponError = '';

  states = [
    'Andhra Pradesh','Delhi','Gujarat','Karnataka','Kerala',
    'Maharashtra','Punjab','Rajasthan','Tamil Nadu','Uttar Pradesh','West Bengal'
  ];

  get items() { return this.cartService.items(); }
  get subtotal() { return this.cartService.totalPrice(); }
  get shipping() { return this.subtotal >= 999 ? 0 : 99; }
  get discount() { return this.couponApplied ? this.couponDiscount : 0; }
  get total() { return this.subtotal + this.shipping - this.discount; }

  get steps(): { id: Step; label: string; icon: string }[] {
    return [
      { id: 'address', label: 'Address',  icon: '📍' },
      { id: 'payment', label: 'Payment',  icon: '💳' },
      { id: 'review',  label: 'Review',   icon: '✅' },
    ];
  }

  get stepIndex(): number {
    return this.steps.findIndex(s => s.id === this.step);
  }

  isStepDone(id: Step): boolean {
    return this.stepIndex > this.steps.findIndex(s => s.id === id);
  }

  goToStep(s: Step) {
    // Only allow going back
    if (this.stepIndex > this.steps.findIndex(st => st.id === s)) {
      this.step = s;
    }
  }

  nextStep() {
    if (this.step === 'address') {
      if (!this.address.firstName || !this.address.email || !this.address.line1 || !this.address.city || !this.address.pincode) {
        alert('Please fill all required fields.');
        return;
      }
      this.step = 'payment';
    } else if (this.step === 'payment') {
      this.step = 'review';
    }
  }

  applyCoupon() {
    this.couponError = '';
    const code = this.couponCode.trim().toUpperCase();
    if (code === 'LUXE20') {
      this.couponApplied = true;
      this.couponDiscount = Math.round(this.subtotal * 0.2);
    } else if (code === 'FLAT200') {
      this.couponApplied = true;
      this.couponDiscount = 200;
    } else {
      this.couponError = 'Invalid coupon code.';
      this.couponApplied = false;
      this.couponDiscount = 0;
    }
  }

  placeOrder() {
    this.orderNumber = 'LW' + Date.now().toString().slice(-8);
    this.cartService.clear();
    this.orderPlaced = true;
  }

  continueShopping() {
    this.router.navigate(['/']);
  }
}
