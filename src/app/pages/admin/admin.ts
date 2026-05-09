import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Auth } from '../../services/auth';
import { OrderService } from '../../services/order';
import { AdminProductService } from '../../services/admin-product';
import { Product } from '../../models/product';
import { Order, OrderStatus } from '../../models/order';

export type AdminView = 'dashboard' | 'orders' | 'customers' | 'products' | 'add-product' | 'edit-product';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin.html',
  styleUrl: './admin.css'
})
export class Admin {
  auth = inject(Auth);
  orderService = inject(OrderService);
  productService = inject(AdminProductService);
  private router = inject(Router);

  activeView = signal<AdminView>('dashboard');
  sidebarOpen = signal(true);

  // ── Orders ────────────────────────────────────────────────────────────────
  orderSearch = '';
  orderStatusFilter: OrderStatus | 'all' = 'all';
  selectedOrder: Order | null = null;

  get filteredOrders() {
    return this.orderService.orders().filter(o => {
      const q = this.orderSearch.toLowerCase();
      const matchSearch = !q || o.id.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) || o.customerEmail.toLowerCase().includes(q);
      const matchStatus = this.orderStatusFilter === 'all' || o.status === this.orderStatusFilter;
      return matchSearch && matchStatus;
    });
  }

  updateOrderStatus(orderId: string, status: string) {
    this.orderService.updateStatus(orderId, status as OrderStatus);
  }

  deleteOrder(orderId: string) {
    if (confirm('Delete this order?')) {
      this.orderService.deleteOrder(orderId);
      if (this.selectedOrder?.id === orderId) this.selectedOrder = null;
    }
  }

  // ── Customers ─────────────────────────────────────────────────────────────
  customerSearch = '';

  get customers() {
    const map = new Map<string, { id: string; name: string; email: string; city: string; orders: number; spent: number }>();
    for (const o of this.orderService.orders()) {
      const ex = map.get(o.customerId);
      if (ex) {
        ex.orders++;
        if (o.status !== 'cancelled') ex.spent += o.total;
      } else {
        map.set(o.customerId, {
          id: o.customerId, name: o.customerName, email: o.customerEmail,
          city: o.city, orders: 1, spent: o.status !== 'cancelled' ? o.total : 0
        });
      }
    }
    const q = this.customerSearch.toLowerCase();
    return Array.from(map.values()).filter(c =>
      !q || c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q)
    );
  }

  // ── Products ──────────────────────────────────────────────────────────────
  productSearch = '';
  productCategoryFilter: 'all' | 'mens' | 'womens' = 'all';

  get filteredProducts() {
    const q = this.productSearch.toLowerCase();
    return this.productService.products().filter(p => {
      const matchSearch = !q || p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q);
      const matchCat = this.productCategoryFilter === 'all' || p.category === this.productCategoryFilter;
      return matchSearch && matchCat;
    });
  }

  deleteProduct(id: string) {
    if (confirm('Delete this product?')) this.productService.delete(id);
  }

  toggleStock(id: string) { this.productService.toggleStock(id); }

  // ── Product Form ──────────────────────────────────────────────────────────
  editingProductId: string | null = null;
  productForm: Partial<Product> & { sizesStr: string; colorsStr: string } = this.emptyForm();

  emptyForm() {
    return {
      name: '', brand: '', price: 0, originalPrice: undefined as number | undefined,
      category: 'mens' as 'mens' | 'womens', subcategory: '', image: '', description: '',
      sizesStr: '', colorsStr: '', rating: 4.5, reviews: 0,
      inStock: true, featured: false, trending: false, newArrival: false, badge: ''
    };
  }

  openAddProduct() {
    this.editingProductId = null;
    this.productForm = this.emptyForm();
    this.activeView.set('add-product');
  }

  openEditProduct(product: Product) {
    this.editingProductId = product.id;
    this.productForm = { ...product, sizesStr: product.sizes.join(', '), colorsStr: product.colors.join(', ') };
    this.activeView.set('edit-product');
  }

  saveProduct() {
    const sizes = (this.productForm.sizesStr || '').split(',').map(s => s.trim()).filter(Boolean);
    const colors = (this.productForm.colorsStr || '').split(',').map(s => s.trim()).filter(Boolean);
    const payload: Omit<Product, 'id'> = {
      name: this.productForm.name || '', brand: this.productForm.brand || '',
      price: Number(this.productForm.price) || 0,
      originalPrice: this.productForm.originalPrice ? Number(this.productForm.originalPrice) : undefined,
      category: this.productForm.category || 'mens', subcategory: this.productForm.subcategory || '',
      image: this.productForm.image || '', description: this.productForm.description || '',
      sizes, colors, rating: Number(this.productForm.rating) || 4.5,
      reviews: Number(this.productForm.reviews) || 0,
      inStock: !!this.productForm.inStock, featured: !!this.productForm.featured,
      trending: !!this.productForm.trending, newArrival: !!this.productForm.newArrival,
      badge: this.productForm.badge || undefined
    };
    if (this.editingProductId) {
      this.productService.update(this.editingProductId, payload);
    } else {
      this.productService.add(payload);
    }
    this.activeView.set('products');
  }

  cancelForm() { this.activeView.set('products'); }

  // ── Dashboard ─────────────────────────────────────────────────────────────
  get recentOrders() {
    return [...this.orderService.orders()]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 5);
  }

  get totalRevenue() { return this.orderService.totalRevenue(); }
  get totalOrders() { return this.orderService.orders().length; }
  get totalCustomers() { return this.customers.length; }
  get totalProducts() { return this.productService.totalProducts(); }

  // ── Helpers ───────────────────────────────────────────────────────────────
  statusColor(status: OrderStatus): string {
    const map: Record<OrderStatus, string> = {
      pending: 'badge-pending', processing: 'badge-processing',
      shipped: 'badge-shipped', delivered: 'badge-delivered', cancelled: 'badge-cancelled'
    };
    return map[status];
  }

  formatCurrency(n: number) { return '₹' + n.toLocaleString('en-IN'); }

  formatDate(d: Date) {
    return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  logout() { this.auth.logout(); this.router.navigate(['/']); }

  navigate(view: AdminView) { this.activeView.set(view); this.selectedOrder = null; }
}
