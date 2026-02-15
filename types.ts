// Core Domain Models matching the Architectural Blueprint

export interface Tenant {
  id: string;
  name: string;
  currency: string;
  createdAt: string;
}

export interface User {
  id: string;
  tenantId: string; // Foreign Key to Tenant
  name: string;
  email: string;
  role: 'OWNER' | 'CASHIER';
}

export interface Category {
  id: string;
  tenantId: string;
  name: string;
  color?: string; // Optional UI helper
}

export interface ProductOptionValue {
  name: string;
  price: number; // Price adjustment (e.g., +0.50)
}

export interface ProductOptionGroup {
  id: string;
  name: string; // e.g. "Size", "Milk", "Toppings"
  required: boolean;
  values: ProductOptionValue[];
}

export interface Product {
  id: string;
  tenantId: string;
  categoryId: string;
  name: string;
  price: number;
  stock: number;
  imageUrl?: string; // Base64 or URL
  options?: ProductOptionGroup[]; // Grouped Addons
}

export interface OrderItem {
  id: string;
  productId: string;
  productName: string;
  quantity: number;
  priceAtSale: number;
  variantDetails?: string; // e.g. "Size: Large (+1.00)"
}

export interface Order {
  id: string;
  tenantId: string;
  cashierId: string;
  items: OrderItem[];
  subtotal: number;
  tax: number;
  total: number;
  status: 'COMPLETED' | 'REFUNDED';
  createdAt: string;
}

// Application State Types
export interface AppState {
  currentTenant: Tenant | null;
  currentUser: User | null;
  view: 'LANDING' | 'AUTH' | 'POS' | 'DASHBOARD' | 'BLUEPRINT';
}