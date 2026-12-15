export interface Product {
  id: string | number;
  name: string;
  category: string;
  price: number;
  stock: number;
  description: string;
  details?: string[];
  specs?: { label: string; value: string }[];
  image: string;
  rating?: number;
  reviewCount?: number;
  isFeatured?: boolean;
  sku?: string;
  createdAt?: string;
}

export interface Category {
  id: string | number;
  name: string;
  slug?: string;
  itemCount: number;
  description?: string;
}

export interface User {
  id: string | number;
  name: string;
  email: string;
  role: 'owner' | 'admin' | 'customer';
  phone?: string;
  created_at?: string;
}

export interface AuthResponse {
  token: string;
  user: User;
  message?: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Address {
  id: string;
  userId: string | number;
  recipientName: string;
  phone: string;
  street: string;
  apartment?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
}

export type OrderStatus = 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';

export interface OrderItem {
  id: string;
  productId: string | number;
  productName: string;
  productPrice: number;
  productImage: string;
  quantity: number;
  totalPrice: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string | number;
  userEmail: string;
  userName: string;
  items: OrderItem[];
  shippingAddress: Address;
  paymentMethod: 'credit_card' | 'cash_on_delivery' | 'bank_transfer';
  subtotal: number;
  shippingFee: number;
  totalAmount: number;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
  trackingNumber?: string;
  notes?: string;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}
