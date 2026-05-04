import { Component, Input, OnChanges, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProductCard } from '../product-card/product-card';
import { mockProducts } from '../../data/mock-products';
import { Product } from '../../models/product';

@Component({
  selector: 'app-product-grid',
  standalone: true,
  imports: [CommonModule, ProductCard],
  templateUrl: './product-grid.html',
  styleUrl: './product-grid.css'
})
export class ProductGrid implements OnChanges {
  @Input() searchQuery = '';
  @Input() category = 'all';
  @Output() categorySelect = new EventEmitter<string>();

  allProducts = mockProducts;
  activeTab: 'all' | 'trending' | 'new' | 'featured' = 'all';
  activeSub = 'all';

  get subcategories(): string[] {
    const base = this.category === 'all' ? this.allProducts : this.allProducts.filter(p => p.category === this.category);
    const subs = [...new Set(base.map(p => p.subcategory))];
    return ['all', ...subs];
  }

  get filteredProducts(): Product[] {
    let list = this.allProducts;

    // Category filter
    if (this.category !== 'all') {
      list = list.filter(p => p.category === this.category);
    }

    // Tab filter
    if (this.activeTab === 'trending') list = list.filter(p => p.trending);
    if (this.activeTab === 'new')      list = list.filter(p => p.newArrival);
    if (this.activeTab === 'featured') list = list.filter(p => p.featured);

    // Subcategory filter
    if (this.activeSub !== 'all') {
      list = list.filter(p => p.subcategory === this.activeSub);
    }

    // Search filter
    if (this.searchQuery) {
      const q = this.searchQuery.toLowerCase();
      list = list.filter(p =>
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.subcategory.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
      );
    }

    return list;
  }

  get trendingProducts(): Product[] {
    return this.allProducts.filter(p => p.trending).slice(0, 4);
  }

  get mensProducts(): Product[] {
    return this.allProducts.filter(p => p.category === 'mens').slice(0, 8);
  }

  get womensProducts(): Product[] {
    return this.allProducts.filter(p => p.category === 'womens').slice(0, 8);
  }

  get sectionTitle(): string {
    if (this.searchQuery) return `Results for "${this.searchQuery}"`;
    if (this.category === 'mens') return "Men's Collection";
    if (this.category === 'womens') return "Women's Collection";
    return 'All Products';
  }

  ngOnChanges() {
    this.activeSub = 'all';
    this.activeTab = 'all';
  }

  setTab(tab: 'all' | 'trending' | 'new' | 'featured') {
    this.activeTab = tab;
    this.activeSub = 'all';
  }
}
