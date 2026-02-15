import { Tenant, User, Product, Category, Order } from '../types';

// In-memory "Database" to demonstrate Data Isolation
// In a real app, this would be your API Client (REST/GraphQL)

class MockDatabase {
  private tenants: Tenant[] = [];
  private users: User[] = [];
  private products: Product[] = [];
  private categories: Category[] = [];
  private orders: Order[] = [];

  constructor() {
    this.seed();
  }

  private seed() {
    // Seed Tenant A
    const tenantA = { id: 't1', name: 'Joe\'s Coffee', currency: 'USD', createdAt: new Date().toISOString() };
    this.tenants.push(tenantA);
    this.users.push({ id: 'u1', tenantId: 't1', name: 'Joe Owner', email: 'joe@coffee.com', role: 'OWNER' });
    this.categories.push({ id: 'c1', tenantId: 't1', name: 'Drinks', color: 'bg-orange-100 text-orange-800' });
    this.products.push({ id: 'p1', tenantId: 't1', categoryId: 'c1', name: 'Espresso', price: 2.50, stock: 100, options: [] });
    this.products.push({ id: 'p2', tenantId: 't1', categoryId: 'c1', name: 'Latte', price: 4.00, stock: 50, options: [
      { id: 'opt1', name: 'Size', required: true, values: [{ name: 'Small', price: 0 }, { name: 'Large', price: 1.0 }] }
    ] });

    // Seed Tenant B (To prove isolation)
    const tenantB = { id: 't2', name: 'Burger Kingpin', currency: 'EUR', createdAt: new Date().toISOString() };
    this.tenants.push(tenantB);
    this.users.push({ id: 'u2', tenantId: 't2', name: 'Burger Boss', email: 'boss@burger.com', role: 'OWNER' });
    this.categories.push({ id: 'c2', tenantId: 't2', name: 'Burgers', color: 'bg-red-100 text-red-800' });
    this.products.push({ id: 'p3', tenantId: 't2', categoryId: 'c2', name: 'Cheese Burger', price: 8.50, stock: 200, options: [] });
  }

  // --- AUTH METHODS ---

  async registerTenant(shopName: string, ownerName: string, email: string): Promise<{ tenant: Tenant, user: User }> {
    const tenantId = `t${Date.now()}`;
    const userId = `u${Date.now()}`;
    
    const newTenant: Tenant = { id: tenantId, name: shopName, currency: 'USD', createdAt: new Date().toISOString() };
    const newUser: User = { id: userId, tenantId, name: ownerName, email, role: 'OWNER' };

    this.tenants.push(newTenant);
    this.users.push(newUser);

    // Add default category
    this.categories.push({ id: `c${Date.now()}`, tenantId, name: 'General', color: 'bg-blue-100 text-blue-800' });

    return { tenant: newTenant, user: newUser };
  }

  async login(email: string): Promise<{ tenant: Tenant, user: User } | null> {
    const user = this.users.find(u => u.email === email);
    if (!user) return null;
    const tenant = this.tenants.find(t => t.id === user.tenantId);
    if (!tenant) return null;
    return { tenant, user };
  }

  // --- DATA ACCESS METHODS (Enforcing Tenant Isolation) ---
  
  // CRITICAL: All methods require tenantId to enforce isolation at the "Query" level.
  // In a real backend, this is done via middleware or RLS (Row Level Security).

  getProducts(tenantId: string): Product[] {
    return this.products.filter(p => p.tenantId === tenantId);
  }

  getCategories(tenantId: string): Category[] {
    return this.categories.filter(c => c.tenantId === tenantId);
  }

  getOrders(tenantId: string): Order[] {
    return this.orders.filter(o => o.tenantId === tenantId).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  // New method for Categories
  addCategory(tenantId: string, name: string): Category {
    const newCat: Category = {
        id: `c${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        tenantId,
        name,
        color: 'bg-gray-100 text-gray-800'
    };
    this.categories.push(newCat);
    return newCat;
  }

  addProduct(tenantId: string, product: Omit<Product, 'id' | 'tenantId'>): Product {
    const newProduct: Product = {
      ...product,
      id: `p${Date.now()}`,
      tenantId // STRICT ENFORCEMENT
    };
    this.products.push(newProduct);
    return newProduct;
  }

  createOrder(tenantId: string, cashierId: string, items: any[], total: number): Order {
    const newOrder: Order = {
      id: `o${Date.now()}`,
      tenantId,
      cashierId,
      items,
      subtotal: total * 0.9, // simplified tax logic
      tax: total * 0.1,
      total,
      status: 'COMPLETED',
      createdAt: new Date().toISOString()
    };
    this.orders.push(newOrder);
    return newOrder;
  }
}

export const db = new MockDatabase();