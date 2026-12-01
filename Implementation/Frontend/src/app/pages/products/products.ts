import { Component, OnInit, ChangeDetectorRef, Inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';

interface BackendProduct {
  product_id: number;
  barcode: string | number;
  name: string;
  category: string | null;
  unit_price: number | string;
  weight_grams: number | string;
  stock_qty: number;
  image_url?: string | null;
}

interface ProductViewModel {
  id: number;
  barcode: string;
  name: string;
  category: string;
  price: number;
  oldPrice: number;
  rating: number;
  image: string;
  description: string;
  stockQty: number;
  weightGrams: number;
}

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './products.html',
  styleUrl: './products.css'
})
export class Products implements OnInit {
  searchText = '';
  selectedCategory = 'All';
  isLoading = false;
  errorMessage = '';

  categories = [
    'All',
    'Fruits',
    'Vegetables',
    'Dairy',
    'Bakery',
    'Grains',
    'Meat',
    'Beverages'
  ];

  products: ProductViewModel[] = [];

  private readonly apiBaseUrl = 'http://localhost:3000/api';
  private readonly backendOrigin = 'http://localhost:3000';

  constructor(
    private http: HttpClient,
    private cdr: ChangeDetectorRef,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.loadProducts();
    }
  }

  private resolveImageUrl(imageUrl?: string | null): string {
    if (!imageUrl) {
      return '';
    }
    const trimmed = imageUrl.trim();
    if (!trimmed) {
      return '';
    }
    if (/^https?:\/\//i.test(trimmed)) {
      return trimmed;
    }
    return `${this.backendOrigin}/${trimmed.replace(/^\/+/, '')}`;
  }

  loadProducts(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.http
      .get<BackendProduct[] | { products?: BackendProduct[]; data?: BackendProduct[] }>(
        `${this.apiBaseUrl}/products`
      )
      .subscribe({
        next: (res) => {
          const rows = Array.isArray(res)
            ? res
            : Array.isArray(res?.products)
            ? res.products
            : Array.isArray(res?.data)
            ? res.data
            : [];

          this.products = rows.map((row) => {
            const price = Number(row.unit_price) || 0;
            const rawCat = (row.category || 'General').trim();
            const matchedCat =
              this.categories.find((c) => c.toLowerCase() === rawCat.toLowerCase()) || rawCat;
            const barcodeStr = String(row.barcode);

            return {
              id: row.product_id,
              barcode: barcodeStr,
              name: row.name,
              category: matchedCat,
              price,
              oldPrice: Math.round(price * 1.15),
              rating: 4.8,
              image: this.resolveImageUrl(row.image_url),
              description: `Barcode: ${barcodeStr} | Weight: ${row.weight_grams}g | In stock: ${row.stock_qty}`,
              stockQty: row.stock_qty,
              weightGrams: Number(row.weight_grams) || 0
            };
          });

          this.isLoading = false;
          this.cdr.markForCheck();
        },
        error: (err) => {
          console.error('Failed to load products:', err);
          this.errorMessage = 'Failed to load products from server.';
          this.isLoading = false;
          this.cdr.markForCheck();
        }
      });
  }

  get filteredProducts() {
    return this.products.filter((product) => {
      const matchesCategory =
        this.selectedCategory === 'All' ||
        product.category.toLowerCase() === this.selectedCategory.toLowerCase();

      const matchesSearch =
        product.name.toLowerCase().includes(this.searchText.toLowerCase()) ||
        product.barcode.toLowerCase().includes(this.searchText.toLowerCase());

      return matchesCategory && matchesSearch;
    });
  }

  selectCategory(category: string): void {
    this.selectedCategory = category;
  }

  addToCart(productOrName: ProductViewModel | string): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    const rawUser =
      localStorage.getItem('smart_shopping_user') ||
      sessionStorage.getItem('smart_shopping_user');

    if (!rawUser) {
      alert('Please login first to add items to your shopping list.');
      return;
    }

    const user = JSON.parse(rawUser);
    const product =
      typeof productOrName === 'string'
        ? this.products.find((p) => p.name === productOrName)
        : productOrName;

    if (!product) {
      alert('Product not found.');
      return;
    }

    this.http
      .post(`${this.apiBaseUrl}/cart`, {
        user_id: user.user_id,
        product_id: product.id,
        quantity: 1
      })
      .subscribe({
        next: () => {
          alert(`${product.name} added to your shopping list!`);
        },
        error: (err) => {
          console.error('Add to cart failed:', err);
          alert('Failed to add item to shopping list.');
        }
      });
  }
}