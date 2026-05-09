import { Injectable, signal, computed } from '@angular/core';
import { Order, OrderStatus } from '../models/order';

const MOCK_ORDERS: Order[] = [
  {
    id: 'ORD-001',
    customerId: 'c1',
    customerName: 'Rahul Sharma',
    customerEmail: 'rahul@example.com',
    items: [
      { productId: 'm1', name: 'Premium Denim Jeans', brand: 'Tommy Hilfiger', image: '/images/men-jeans.jpg', price: 3999, quantity: 1, size: '32', color: 'Dark Blue' },
      { productId: 'm2', name: 'Cotton Casual Shirt', brand: 'Jack & Jones', image: '/images/men-shirt.jpg', price: 2499, quantity: 2, size: 'L', color: 'White' }
    ],
    total: 8997,
    status: 'delivered',
    address: '12, MG Road',
    city: 'Mumbai',
    createdAt: new Date('2026-04-10'),
    updatedAt: new Date('2026-04-14')
  },
  {
    id: 'ORD-002',
    customerId: 'c2',
    customerName: 'Priya Patel',
    customerEmail: 'priya@example.com',
    items: [
      { productId: 'w1', name: 'Floral Wrap Dress', brand: 'Zara', image: 'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=600&q=80', price: 3499, quantity: 1, size: 'S', color: 'Floral Pink' }
    ],
    total: 3499,
    status: 'shipped',
    address: '45, Park Street',
    city: 'Kolkata',
    createdAt: new Date('2026-04-28'),
    updatedAt: new Date('2026-05-01')
  },
  {
    id: 'ORD-003',
    customerId: 'c3',
    customerName: 'Amit Verma',
    customerEmail: 'amit@example.com',
    items: [
      { productId: 'm5', name: 'Leather Biker Jacket', brand: 'Pepe Jeans', image: '/images/product-jacket.jpg', price: 8999, quantity: 1, size: 'M', color: 'Black' }
    ],
    total: 8999,
    status: 'processing',
    address: '7, Connaught Place',
    city: 'Delhi',
    createdAt: new Date('2026-05-05'),
    updatedAt: new Date('2026-05-05')
  },
  {
    id: 'ORD-004',
    customerId: 'c4',
    customerName: 'Sneha Iyer',
    customerEmail: 'sneha@example.com',
    items: [
      { productId: 'w5', name: 'Oversized Blazer', brand: 'Mango', image: 'https://images.unsplash.com/photo-1548624313-0396c75e4b1a?w=600&q=80', price: 5499, quantity: 1, size: 'M', color: 'Camel' },
      { productId: 'w6', name: 'Strappy Block Heels', brand: 'Steve Madden', image: 'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=600&q=80', price: 4999, quantity: 1, size: '7', color: 'Nude' }
    ],
    total: 10498,
    status: 'pending',
    address: '22, Brigade Road',
    city: 'Bangalore',
    createdAt: new Date('2026-05-08'),
    updatedAt: new Date('2026-05-08')
  },
  {
    id: 'ORD-005',
    customerId: 'c5',
    customerName: 'Karan Mehta',
    customerEmail: 'karan@example.com',
    items: [
      { productId: 'm6', name: 'Running Sneakers', brand: 'Nike', image: '/images/product-sneakers.jpg', price: 5999, quantity: 1, size: '9', color: 'White/Black' }
    ],
    total: 5999,
    status: 'cancelled',
    address: '3, Anna Salai',
    city: 'Chennai',
    createdAt: new Date('2026-04-20'),
    updatedAt: new Date('2026-04-21')
  },
  {
    id: 'ORD-006',
    customerId: 'c1',
    customerName: 'Rahul Sharma',
    customerEmail: 'rahul@example.com',
    items: [
      { productId: 'm8', name: 'Jogger Track Pants', brand: 'Adidas', image: '/images/men-lower.jpg', price: 2799, quantity: 2, size: 'L', color: 'Black' }
    ],
    total: 5598,
    status: 'delivered',
    address: '12, MG Road',
    city: 'Mumbai',
    createdAt: new Date('2026-05-01'),
    updatedAt: new Date('2026-05-04')
  },
  {
    id: 'ORD-007',
    customerId: 'c6',
    customerName: 'Divya Nair',
    customerEmail: 'divya@example.com',
    items: [
      { productId: 'w12', name: 'Puffer Jacket', brand: 'The North Face', image: 'https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?w=600&q=80', price: 9999, quantity: 1, size: 'S', color: 'Blush Pink' }
    ],
    total: 9999,
    status: 'shipped',
    address: '8, Marine Drive',
    city: 'Kochi',
    createdAt: new Date('2026-05-07'),
    updatedAt: new Date('2026-05-08')
  }
];

@Injectable({ providedIn: 'root' })
export class OrderService {
  private _orders = signal<Order[]>(MOCK_ORDERS);

  readonly orders = this._orders.asReadonly();

  readonly totalRevenue = computed(() =>
    this._orders()
      .filter(o => o.status !== 'cancelled')
      .reduce((sum, o) => sum + o.total, 0)
  );

  readonly pendingCount = computed(() =>
    this._orders().filter(o => o.status === 'pending').length
  );

  readonly deliveredCount = computed(() =>
    this._orders().filter(o => o.status === 'delivered').length
  );

  updateStatus(orderId: string, status: OrderStatus): void {
    this._orders.update(orders =>
      orders.map(o => o.id === orderId ? { ...o, status, updatedAt: new Date() } : o)
    );
  }

  deleteOrder(orderId: string): void {
    this._orders.update(orders => orders.filter(o => o.id !== orderId));
  }
}
