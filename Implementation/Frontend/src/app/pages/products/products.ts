import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';

interface BackendProduct {
  product_id: number;
  barcode: string;
  name: string;
  category: string | null;
  unit_price: number | string;
  weight_grams: number | string;
  stock_qty: number;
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

  // Database table 
  private readonly defaultImages: Record<string, string> = {
    Fruits: 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=500',
    Vegetables: 'https://images.unsplash.com/photo-1459411621453-7b03977f4bfc?w=500',
    Dairy: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?w=500',
    Bakery: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=500',
    Grains: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=500',
    Meat: 'https://images.unsplash.com/photo-1604503468506-a8da13d82791?w=500',
    Beverages: 'https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=500'
  };

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.loadProducts();
  }

  loadProducts(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.http.get<BackendProduct[]>(`${this.apiBaseUrl}/products`).subscribe({
      next: (rows) => {
        this.isLoading = false;
        this.products = rows.map((row) => {
          const price = Number(row.unit_price) || 0;
          const category = row.category || 'General';
          return {
            id: row.product_id,
            barcode: row.barcode,
            name: row.name,
            category,
            price,
            oldPrice: Math.round(price * 1.15),
            rating: 4.8,
            image:
              this.defaultImages[category] ||
              'https://images.unsplash.com/photo-1542838132-92c53300491e?w=500',
            description: `Barcode: ${row.barcode} | Weight: ${row.weight_grams}g | In stock: ${row.stock_qty}`,
            stockQty: row.stock_qty,
            weightGrams: Number(row.weight_grams) || 0
          };
        });
      },
      error: (err) => {
        this.isLoading = false;
        console.error('Failed to load products:', err);
        this.errorMessage = 'Failed to load products from server.';
      }
    });
  }

  get filteredProducts() {
    return this.products.filter((product) => {
      const matchesCategory =
        this.selectedCategory === 'All' ||
        product.category === this.selectedCategory;

      const matchesSearch =
        product.name.toLowerCase().includes(this.searchText.toLowerCase()) ||
        product.barcode.toLowerCase().includes(this.searchText.toLowerCase());

      return matchesCategory && matchesSearch;
    });
  }

  selectCategory(category: string): void {
    this.selectedCategory = category;
  }

  // products.html 
  addToCart(productOrName: ProductViewModel | string): void {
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