import { Product, Category, User, AuthResponse, Address, Order, OrderStatus } from '../types';
import { getProductPlaceholderSvg } from '../utils/productImages';

/**
 * SmartCart Centralized API Service Layer
 * Designed to communicate seamlessly with Go (Golang) REST API + PostgreSQL
 */
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

export const API_ENDPOINTS = {
  users: `${API_BASE_URL}/users`,
  products: `${API_BASE_URL}/products`,
  productById: (id: string | number) => `${API_BASE_URL}/products/${id}`,
  categories: `${API_BASE_URL}/categories`,
  login: `${API_BASE_URL}/auth/login`,
  register: `${API_BASE_URL}/auth/register`,
  me: `${API_BASE_URL}/auth/me`,
  addresses: `${API_BASE_URL}/addresses`,
  addressById: (id: string) => `${API_BASE_URL}/addresses/${id}`,
  orders: `${API_BASE_URL}/orders`,
  orderById: (id: string) => `${API_BASE_URL}/orders/${id}`,
  adminUpdateOrder: (id: string) => `${API_BASE_URL}/admin/orders/${id}/status`,
};

const TOKEN_KEY = 'smartcart_auth_jwt';
const USER_KEY = 'smartcart_auth_user';
const PRODUCTS_KEY = 'smartcart_persisted_products';
const CATEGORIES_KEY = 'smartcart_persisted_categories';
const ADDRESSES_KEY = 'smartcart_persisted_addresses';
const ORDERS_KEY = 'smartcart_persisted_orders';

export const authStorage = {
  getToken: (): string | null => {
    try {
      return localStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  },
  setToken: (token: string): void => {
    try {
      localStorage.setItem(TOKEN_KEY, token);
    } catch (e) {
      console.warn('Failed to save token to localStorage', e);
    }
  },
  removeToken: (): void => {
    try {
      localStorage.removeItem(TOKEN_KEY);
    } catch (e) {
      console.warn('Failed to remove token', e);
    }
  },
  getUser: (): User | null => {
    try {
      const data = localStorage.getItem(USER_KEY);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  },
  setUser: (user: User): void => {
    try {
      localStorage.setItem(USER_KEY, JSON.stringify(user));
    } catch (e) {
      console.warn('Failed to save user', e);
    }
  },
  removeUser: (): void => {
    try {
      localStorage.removeItem(USER_KEY);
    } catch (e) {
      console.warn('Failed to remove user', e);
    }
  },
};

function getHeaders(customHeaders: Record<string, string> = {}): Record<string, string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...customHeaders,
  };

  const token = authStorage.getToken();
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  return headers;
}

async function getErrorMessage(
  response: Response,
  fallback: string
): Promise<string> {
  const text = await response.text();

  if (!text) {
    return fallback;
  }

  try {
    const data = JSON.parse(text);
    return data.message || data.error || text;
  } catch {
    return text;
  }
}



// -------------------------------------------------------------
// High-Resolution Studio Photography Products (with SVG fallback)
// -------------------------------------------------------------
const INITIAL_CATEGORIES: Category[] = [
  { id: 'cat-1', name: 'Workspaces', slug: 'workspaces', itemCount: 3, description: 'Ergonomic tools, machined metal risers, and architectural task lamps.' },
  { id: 'cat-2', name: 'Audio & Acoustics', slug: 'audio', itemCount: 2, description: 'Studio reference monitors, planar headphones, and acoustic dampening.' },
  { id: 'cat-3', name: 'Time & Objects', slug: 'timepieces', itemCount: 2, description: 'Architectural analog timepieces, solid brass clocks, and desk sculpture.' },
  { id: 'cat-4', name: 'Daily Goods', slug: 'daily-goods', itemCount: 2, description: 'Full-grain leather sleeves, ceramic drinkware, and precision pens.' },
];

const INITIAL_ADDRESSES: Address[] = [
  {
    id: 'addr-1',
    userId: 'usr-customer-1',
    recipientName: 'Alex Mercer',
    phone: '+1 (555) 234-5678',
    street: '742 Evergreen Terrace',
    apartment: 'Apt 4B',
    city: 'San Francisco',
    state: 'CA',
    postalCode: '94107',
    country: 'United States',
    isDefault: true,
  },
  {
    id: 'addr-2',
    userId: 'usr-customer-1',
    recipientName: 'Alex Mercer (Studio)',
    phone: '+1 (555) 876-5432',
    street: '100 Industrial Parkway',
    apartment: 'Suite 200',
    city: 'Oakland',
    state: 'CA',
    postalCode: '94607',
    country: 'United States',
    isDefault: false,
  }
];

const INITIAL_ORDERS: Order[] = [
  {
    id: 'ord-1001',
    orderNumber: 'SC-89210',
    userId: 'usr-customer-1',
    userEmail: 'alex@domain.com',
    userName: 'Alex Mercer',
    items: [
      {
        id: 'item-1',
        productId: 'prod-1',
        productName: 'Kanto Stature Minimalist LED Task Lamp',
        productPrice: 185.00,
        productImage: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=1000&q=80',
        quantity: 1,
        totalPrice: 185.00,
      },
      {
        id: 'item-2',
        productId: 'prod-4',
        productName: 'Stoneware Pour-Over & Decanter Set',
        productPrice: 74.00,
        productImage: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=1000&q=80',
        quantity: 1,
        totalPrice: 74.00,
      }
    ],
    shippingAddress: INITIAL_ADDRESSES[0],
    paymentMethod: 'credit_card',
    subtotal: 259.00,
    shippingFee: 0.00,
    totalAmount: 259.00,
    status: 'shipped',
    trackingNumber: 'TRK-98421048-US',
    createdAt: '2026-03-28T14:22:00Z',
    updatedAt: '2026-03-29T09:15:00Z',
    notes: 'Please leave in the parcel locker if unavailable.'
  },
  {
    id: 'ord-1002',
    orderNumber: 'SC-89211',
    userId: 'usr-customer-1',
    userEmail: 'alex@domain.com',
    userName: 'Alex Mercer',
    items: [
      {
        id: 'item-3',
        productId: 'prod-2',
        productName: 'Nordic Acoustic Studio Headphone',
        productPrice: 290.00,
        productImage: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1000&q=80',
        quantity: 1,
        totalPrice: 290.00,
      }
    ],
    shippingAddress: INITIAL_ADDRESSES[0],
    paymentMethod: 'credit_card',
    subtotal: 290.00,
    shippingFee: 0.00,
    totalAmount: 290.00,
    status: 'delivered',
    trackingNumber: 'TRK-98311200-US',
    createdAt: '2026-03-15T11:00:00Z',
    updatedAt: '2026-03-18T16:30:00Z',
  }
];

// In-Memory / LocalStorage persistence layer
function loadPersisted<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function savePersisted<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.warn('Failed to persist state', e);
  }
}

let storedProducts: Product[] = [];
let storedCategories: Category[] = loadPersisted(CATEGORIES_KEY, INITIAL_CATEGORIES);
let storedAddresses: Address[] = loadPersisted(ADDRESSES_KEY, INITIAL_ADDRESSES);
let storedOrders: Order[] = loadPersisted(ORDERS_KEY, INITIAL_ORDERS);

export interface ProductQueryParams {
  category?: string;
  search?: string;
  sort?: 'price_asc' | 'price_desc' | 'name' | 'featured' | 'newest';
  minPrice?: number;
  maxPrice?: number;
  page?: number;
  limit?: number;
}

export const api = {
  // -------------------------------------------------------------
  // Products Management
  // -------------------------------------------------------------
  async getProducts(params: ProductQueryParams = {}): Promise<{ products: Product[]; total: number; page: number }> {
    const query = new URLSearchParams();

    if (params.category && params.category !== 'all') {
      query.append('category', params.category);
    }

    if (params.search) {
      query.append('search', params.search);
    }

    if (params.sort) {
      query.append('sort', params.sort);
    }

    if (params.minPrice !== undefined && params.minPrice >= 0) {
      query.append('minPrice', String(params.minPrice));
    }

    if (params.maxPrice !== undefined && params.maxPrice >= 0) {
      query.append('maxPrice', String(params.maxPrice));
    }

    if (params.page) {
      query.append('page', String(params.page));
    }

    if (params.limit) {
      query.append('limit', String(params.limit));
    }

    const response = await fetch(`${API_ENDPOINTS.products}?${query.toString()}`, {
      method: 'GET',
      headers: getHeaders(),
    });

    if (!response.ok) {
      throw new Error(await getErrorMessage(response, 'Failed to load products'));
    }

    const data = await response.json();
    const rawList: any[] = Array.isArray(data) ? data : (data.products || []);

    const normalized: Product[] = rawList.map((p: any) => ({
      ...p,
      id: p.id,
      name: p.name || 'Product',
      category: p.category || 'General',
      price: Number(p.price ?? 0),
      stock: Number(p.stock ?? 0),
      description: p.description || '',
      details: p.details || (p.description ? [p.description] : []),
      specs: p.specs || [],
      image: p.image || getProductPlaceholderSvg(p.name || 'Product', p.category || 'Goods'),
      rating: p.rating ?? 0,
      reviewCount: p.reviewCount ?? 0,
      isFeatured: Boolean(p.isFeatured),
      sku: p.sku || `SKU-${p.id}`,
      createdAt: p.createdAt || p.created_at || new Date().toISOString(),
    }));

    return {
      products: normalized,
      total: typeof data.total === 'number' ? data.total : normalized.length,
      page: params.page || 1,
    };
  },

  async getProductById(id: string | number): Promise<Product> {
    const response = await fetch(API_ENDPOINTS.productById(id), {
      method: 'GET',
      headers: getHeaders(),
    });

    if (!response.ok) {
      throw new Error(
        await getErrorMessage(response, `Product #${id} was not found.`)
      );
    }

    const raw = await response.json();
    const p = raw.product || raw;

    return {
      ...p,
      id: p.id,
      name: p.name || 'Product',
      category: p.category || 'General',
      price: Number(p.price ?? 0),
      stock: Number(p.stock ?? 0),
      description: p.description || '',
      details: p.details || (p.description ? [p.description] : []),
      specs: p.specs || [],
      image: p.image || getProductPlaceholderSvg(p.name || 'Product', p.category || 'Goods'),
      rating: p.rating ?? 0,
      reviewCount: p.reviewCount ?? 0,
      isFeatured: Boolean(p.isFeatured),
      sku: p.sku || `SKU-${p.id}`,
      createdAt: p.createdAt || p.created_at || new Date().toISOString(),
    };
  },

  async createProduct(productData: Omit<Product, 'id'>): Promise<Product> {
    const categoriesResponse = await fetch(API_ENDPOINTS.categories, {
      method: 'GET',
      headers: getHeaders(),
    });

    if (!categoriesResponse.ok) {
      throw new Error('Failed to load categories');
    }

    const categoriesData = await categoriesResponse.json();

    const categories: any[] = Array.isArray(categoriesData)
      ? categoriesData
      : (categoriesData.categories || []);

    const category = categories.find(
      (c: any) =>
        String(c.id) === String(productData.category) ||
        String(c.name).toLowerCase() === String(productData.category).toLowerCase()
    );

    if (!category) {
      throw new Error(`Category "${productData.category}" was not found.`);
    }

    const requestBody = {
      name: productData.name,
      description: productData.description || '',
      price: Number(productData.price),
      stock: Number(productData.stock),
      category_id: Number(category.id),
      image: productData.image || null,
    };

    const response = await fetch(`${API_ENDPOINTS.products}/create`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      throw new Error(
        await getErrorMessage(response, 'Failed to create product')
      );
    }

    const data = await response.json();

    return {
      id: data.id,
      name: data.name || productData.name,
      category: data.category || category.name,
      price: Number(data.price ?? productData.price),
      stock: Number(data.stock ?? productData.stock),
      description: data.description || productData.description || '',
      details: productData.details || [],
      specs: productData.specs || [],
      image: data.image || productData.image || getProductPlaceholderSvg(
        data.name || productData.name,
        data.category || category.name
      ),
      rating: productData.rating ?? 4.8,
      reviewCount: productData.reviewCount ?? 0,
      isFeatured: productData.isFeatured ?? false,
      sku: productData.sku || `SKU-${data.id}`,
      createdAt: data.created_at || new Date().toISOString(),
    };
  },

  async updateProduct(id: string | number, updates: Partial<Product>): Promise<Product> {
    const existingProduct = await this.getProductById(id);

    const categoriesResponse = await fetch(API_ENDPOINTS.categories, {
      method: 'GET',
      headers: getHeaders(),
    });

    if (!categoriesResponse.ok) {
      throw new Error('Failed to load categories');
    }

    const categoriesData = await categoriesResponse.json();

    const categories: any[] = Array.isArray(categoriesData)
      ? categoriesData
      : (categoriesData.categories || []);

    const selectedCategory = updates.category ?? existingProduct.category;

    const category = categories.find(
      (c: any) =>
        String(c.id) === String(selectedCategory) ||
        String(c.name).toLowerCase() === String(selectedCategory).toLowerCase()
    );

    if (!category) {
      throw new Error(`Category "${selectedCategory}" was not found.`);
    }

    const requestBody = {
      name: updates.name ?? existingProduct.name,
      description: updates.description ?? existingProduct.description ?? '',
      price: Number(updates.price ?? existingProduct.price),
      stock: Number(updates.stock ?? existingProduct.stock),
      category_id: Number(category.id),
      image: updates.image ?? existingProduct.image ?? null,
    };

    const response = await fetch(API_ENDPOINTS.productById(id), {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      throw new Error(
        await getErrorMessage(response, 'Failed to update product')
      );
    }

    return await response.json();
  },

  async deleteProduct(id: string | number): Promise<void> {
    const response = await fetch(API_ENDPOINTS.productById(id), {
      method: 'DELETE',
      headers: getHeaders(),
    });

    if (!response.ok) {
      throw new Error(
        await getErrorMessage(response, 'Failed to delete product')
      );
    }
  },
  // -------------------------------------------------------------
  // Categories Management
  // -------------------------------------------------------------

  async getCategories(): Promise<Category[]> {
    const response = await fetch(API_ENDPOINTS.categories, {
      method: 'GET',
      headers: getHeaders(),
    });

    if (!response.ok) {
      throw new Error(
        await getErrorMessage(response, 'Failed to load categories')
      );
    }

    const data = await response.json();

    const rawList: any[] = Array.isArray(data)
      ? data
      : (data.categories || []);

    return rawList.map((c: any) => ({
      id: c.id,
      name: c.name,
      slug: c.slug || c.name.toLowerCase().replace(/\s+/g, '-'),
      description: c.description || '',
      itemCount: typeof c.itemCount === 'number'
        ? c.itemCount
        : (typeof c.item_count === 'number' ? c.item_count : 0),
    }));
  },

  async createCategory(cat: {
    name: string;
    description?: string;
  }): Promise<Category> {
    const response = await fetch(`${API_ENDPOINTS.categories}/create`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({
        name: cat.name,
        description: cat.description || '',
      }),
    });

    if (!response.ok) {
      throw new Error(
        await getErrorMessage(response, 'Failed to create category')
      );
    }

    const data = await response.json();

    return {
      id: data.id,
      name: data.name,
      slug: data.name.toLowerCase().replace(/\s+/g, '-'),
      description: data.description || '',
      itemCount: 0,
    };
  },

  async deleteCategory(id: string | number): Promise<void> {
    const response = await fetch(`${API_ENDPOINTS.categories}/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });

    if (!response.ok) {
      throw new Error(
        await getErrorMessage(response, 'Failed to delete category')
      );
    }
  },
  // -------------------------------------------------------------
  // Addresses Management
  // -------------------------------------------------------------
  async getAddresses(userId?: string | number): Promise<Address[]> {
    try {
      const res = await fetch(API_ENDPOINTS.addresses, {
        method: 'GET',
        headers: getHeaders(),
      });
      if (res.ok) return await res.json();
    } catch {
      // Fallback
    }

    if (userId) {
      return storedAddresses.filter(a => String(a.userId) === String(userId));
    }
    return storedAddresses;
  },

  async createAddress(addressData: Omit<Address, 'id'>): Promise<Address> {
    try {
      const res = await fetch(API_ENDPOINTS.addresses, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(addressData),
      });
      if (res.ok) return await res.json();
    } catch {
      // Fallback
    }

    if (addressData.isDefault) {
      storedAddresses = storedAddresses.map(a => ({ ...a, isDefault: false }));
    }

    const newAddr: Address = {
      ...addressData,
      id: `addr-${Date.now()}`,
    };

    storedAddresses = [newAddr, ...storedAddresses];
    savePersisted(ADDRESSES_KEY, storedAddresses);
    return newAddr;
  },

  async updateAddress(id: string, updates: Partial<Address>): Promise<Address> {
    if (updates.isDefault) {
      storedAddresses = storedAddresses.map(a => ({ ...a, isDefault: a.id === id }));
    }

    const idx = storedAddresses.findIndex(a => a.id === id);
    if (idx === -1) throw new Error('Address not found');

    const updated = { ...storedAddresses[idx], ...updates };
    storedAddresses[idx] = updated;
    savePersisted(ADDRESSES_KEY, storedAddresses);
    return updated;
  },

  async deleteAddress(id: string): Promise<void> {
    storedAddresses = storedAddresses.filter(a => a.id !== id);
    savePersisted(ADDRESSES_KEY, storedAddresses);
  },

  // -------------------------------------------------------------
  // Orders & Tracking Management
  // -------------------------------------------------------------
  async getOrders(userId?: string | number): Promise<Order[]> {
    try {
      const res = await fetch(API_ENDPOINTS.orders, {
        method: 'GET',
        headers: getHeaders(),
      });
      if (res.ok) return await res.json();
    } catch {
      // Fallback
    }

    if (userId) {
      return storedOrders.filter(o => String(o.userId) === String(userId));
    }
    return storedOrders;
  },

  async getOrderById(id: string): Promise<Order> {
    try {
      const res = await fetch(API_ENDPOINTS.orderById(id), {
        method: 'GET',
        headers: getHeaders(),
      });
      if (res.ok) return await res.json();
    } catch {
      // Fallback
    }

    const found = storedOrders.find(o => o.id === id || o.orderNumber === id);
    if (!found) throw new Error(`Order #${id} was not found.`);
    return found;
  },

  async createOrder(payload: {
    userId: string | number;
    userName: string;
    userEmail: string;
    items: { product: Product; quantity: number }[];
    shippingAddress: Address;
    paymentMethod: 'credit_card' | 'cash_on_delivery' | 'bank_transfer';
    notes?: string;
  }): Promise<Order> {
    const response = await fetch(API_ENDPOINTS.orders, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error(
        await getErrorMessage(response, 'Failed to create order')
      );
    }

    return await response.json();
  },

  async updateOrderStatus(
    orderId: string,
    status: OrderStatus,
    trackingNumber?: string
  ): Promise<Order> {
    const response = await fetch(API_ENDPOINTS.adminUpdateOrder(orderId), {
      method: 'PATCH',
      headers: getHeaders(),
      body: JSON.stringify({ status, trackingNumber }),
    });

    if (!response.ok) {
      throw new Error(
        await getErrorMessage(response, 'Failed to update order status')
      );
    }

    return await response.json();
  },

  // -------------------------------------------------------------
  // Authentication & Session
  // -------------------------------------------------------------
  async login(payload: { email: string; password: string }): Promise<AuthResponse> {
    const response = await fetch(API_ENDPOINTS.login, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error(
        await getErrorMessage(response, 'Invalid email or password')
      );
    }

    const data = await response.json();

    const user: User = {
      ...data.user,
      role: data.user.role || 'customer',
    };

    const authResponse: AuthResponse = {
      token: data.token,
      user,
      message: data.message,
    };

    authStorage.setToken(authResponse.token);
    authStorage.setUser(authResponse.user);

    return authResponse;
  },

  async register(payload: {
    name: string;
    email: string;
    password: string;
    role?: 'customer' | 'admin';
  }): Promise<AuthResponse> {
    const response = await fetch(API_ENDPOINTS.register, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: payload.name,
        email: payload.email,
        password: payload.password,
      }),
    });

    if (!response.ok) {
      throw new Error(
        await getErrorMessage(response, 'Registration failed')
      );
    }

    const data = await response.json();

    const user: User = {
      ...data.user,
      role: data.user.role || 'customer',
    };

    const authResponse: AuthResponse = {
      token: data.token,
      user,
      message: data.message,
    };

    authStorage.setToken(authResponse.token);
    authStorage.setUser(authResponse.user);

    return authResponse;
  },

  async getCurrentUser(): Promise<User | null> {
    const token = authStorage.getToken();

    if (!token) {
      return null;
    }

    const response = await fetch(API_ENDPOINTS.me, {
      method: 'GET',
      headers: getHeaders(),
    });

    if (!response.ok) {
      authStorage.removeToken();
      authStorage.removeUser();
      return null;
    }

    const data = await response.json();

    const user: User = {
      ...data,
      role: data.role || 'customer',
    };

    authStorage.setUser(user);

    return user;
  },
  // -------------------------------------------------------------
  // Users Management (Go REST API: GET /api/users)
  // -------------------------------------------------------------
  async getUsers(): Promise<User[]> {
    try {
      const response = await fetch(API_ENDPOINTS.users, {
        method: 'GET',
        headers: getHeaders(),
      });
      if (response.ok) {
        const data = await response.json();
        const rawList: any[] = Array.isArray(data) ? data : (data.users || []);
        return rawList.map((u: any) => ({
          id: u.id,
          name: u.name || 'Registered User',
          email: u.email || '',
          role: u.role || (u.email && u.email.toLowerCase().includes('admin') ? 'admin' : 'customer'),
          created_at: u.created_at || u.CreatedAt || new Date().toISOString(),
        }));
      }
    } catch {
      // Offline fallback
    }

    return [
      {
        id: 1,
        name: 'Admin Director',
        email: 'admin@smartcart.internal',
        role: 'admin',
        created_at: new Date().toISOString(),
      },
      {
        id: 2,
        name: 'Alex Mercer',
        email: 'alex@domain.com',
        role: 'customer',
        created_at: new Date().toISOString(),
      },
    ];
  },

  // -------------------------------------------------------------
  // Owner Management
  // -------------------------------------------------------------

  async getOwnerUsers(): Promise<User[]> {
    const response = await fetch(`${API_BASE_URL}/owner/users`, {
      method: 'GET',
      headers: getHeaders(),
    });

    if (!response.ok) {
      throw new Error(await getErrorMessage(response, 'Failed to load users'));
    }

    const data = await response.json();

    return (Array.isArray(data) ? data : data.users || []).map((u: any) => ({
      id: u.id,
      name: u.name || 'Registered User',
      email: u.email || '',
      role: u.role || 'customer',
      created_at: u.created_at || u.CreatedAt || '',
    }));
  },

  async ownerCreateUser(payload: {
    name: string;
    email: string;
    password: string;
    role: 'admin' | 'customer';
  }): Promise<User> {
    const response = await fetch(`${API_BASE_URL}/owner/users/create`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error(await getErrorMessage(response, 'Failed to create account'));
    }

    return await response.json();
  },

  async ownerUpdateUserRole(userId: number, role: 'admin' | 'customer'): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/owner/users/role`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify({
        user_id: userId,
        role,
      }),
    });

    if (!response.ok) {
      throw new Error(await getErrorMessage(response, 'Failed to update user role'));
    }
  },

  async ownerDeleteUser(userId: number): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/owner/users/delete`, {
      method: 'DELETE',
      headers: getHeaders(),
      body: JSON.stringify({
        user_id: userId,
      }),
    });

    if (!response.ok) {
      throw new Error(await getErrorMessage(response, 'Failed to delete user'));
    }
  },

  logout(): void {
    authStorage.removeToken();
    authStorage.removeUser();
  }
};
