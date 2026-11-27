export enum CountryCode {
  US = 'US',
  UK = 'UK',
}

export enum CurrencyCode {
  USD = 'USD',
  GBP = 'GBP',
}

export enum OrderStatus {
  PENDING = 'Pending',
  PROCESSING = 'Processing',
  SHIPPED = 'Shipped',
  DELIVERED = 'Delivered',
  CANCELLED = 'Cancelled',
}

export enum CategoryName {
  DRESSES = 'Dresses',
  TOPS = 'Tops & Shirts',
  COORDS = 'Co-ord Sets',
  BOTTOMS = 'Jeans & Trousers',
  BAGS = 'Bags',
  JEWELRY = 'Jewelry',
  ACCESSORIES = 'Accessories',
}

export interface ColorOption {
  name: string;
  hex: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: CategoryName;
  description: string;
  details: string[];
  priceUSD: number;
  priceGBP: number;
  originalPriceUSD?: number;
  originalPriceGBP?: number;
  images: string[];
  sizes: string[];
  requiresSize: boolean;
  colors: ColorOption[];
  stock: number;
  sku: string;
  rating: number;
  reviewCount: number;
  isNewArrival: boolean;
  isBestSeller: boolean;
  isTrending: boolean;
  discountPercent?: number;
}

export interface CategoryInfo {
  id: string;
  name: CategoryName;
  slug: string;
  description: string;
  image: string;
  displayOrder: number;
}

export interface CartItem {
  cartItemId: string;
  productId: string;
  slug: string;
  name: string;
  category: CategoryName;
  image: string;
  priceUSD: number;
  priceGBP: number;
  selectedSize: string;
  selectedColor: string;
  availableSizes: string[];
  availableColors: ColorOption[];
  requiresSize: boolean;
  quantity: number;
  maxStock: number;
}

export interface SavedAddress {
  id: string;
  label: string;
  fullName: string;
  phone: string;
  addressLine1: string;
  city: string;
  region: string;
  postalCode: string;
  country: CountryCode;
  isDefault?: boolean;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  phone?: string;
  preferredCountry?: CountryCode;
  savedAddresses?: SavedAddress[];
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface OrderItem {
  productId: string;
  name: string;
  sku: string;
  image: string;
  selectedSize: string;
  selectedColor: string;
  quantity: number;
  unitPrice: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  city: string;
  region: string;
  postalCode: string;
  country: CountryCode;
  shippingMethod: 'standard' | 'express';
  currency: CurrencyCode;
  subtotal: number;
  shippingCost: number;
  taxEstimate: number;
  discountCode?: string;
  discountAmount: number;
  total: number;
  items: OrderItem[];
  paymentMode: 'stripe_test' | 'demo';
  paymentStatus: 'demo_unpaid' | 'paid' | 'refunded';
  status: OrderStatus;
  createdAtIso?: string;
}

export interface Review {
  id: string;
  productId: string;
  userId: string;
  authorName: string;
  rating: number;
  comment: string;
  createdAtIso: string;
  verifiedPurchase?: boolean;
}

export interface Coupon {
  code: string;
  discountPercent: number;
  active: boolean;
  minOrderUSD: number;
  minOrderGBP: number;
  description: string;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}
