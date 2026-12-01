export type ViewName =
  | 'home'
  | 'search'
  | 'detail'
  | 'auth_login'
  | 'auth_register'
  | 'auth_otp'
  | 'auth_success'
  | 'auth_forgot'
  | 'address'
  | 'cart'
  | 'checkout'
  | 'payment_qris'
  | 'payment_va'
  | 'payment_expired'
  | 'payment_success'
  | 'order_preparing'
  | 'order_delivering'
  | 'order_completed'
  | 'orders'
  | 'review'
  | 'review_success'
  | 'help'
  | 'chat_cs'
  | 'chat_driver';

export type FoodCategory = 'makanan' | 'minuman';

export type HomeSortMode = 'terdekat' | 'termurah' | 'terpopuler';

export interface PackageBreakdownItem {
  name: string;
  price: number;
}

export interface MenuItem {
  id: string;
  title: string;
  subtitle: string;
  vendor: string;
  category: FoodCategory;
  popularTag: string;
  price: number;
  rating: number;
  reviewCount: number;
  etaText: string;
  etaMinutes: number;
  distanceKm: number;
  deliveryFee: number;
  imageUrl: string;
  imageKey: string;
  description: string;
  highlightNote: string;
  packageItems: PackageBreakdownItem[];
}

export interface CartItem {
  id: string;
  menuId: string;
  title: string;
  subtitle: string;
  vendor: string;
  price: number;
  quantity: number;
  selected: boolean;
  category: FoodCategory;
  imageKey: string;
  imageUrl: string;
}

export interface DeliveryAddress {
  id: string;
  label: string;
  recipientName: string;
  phone: string;
  fullAddress: string;
  notes: string;
  isDefault: boolean;
}

export type OrderStatus =
  | 'pending_payment'
  | 'paid'
  | 'preparing'
  | 'delivering'
  | 'completed'
  | 'expired';

export type PaymentMethod = 'qris' | 'bca_va';

export interface OrderLineItem {
  menuId: string;
  title: string;
  subtitle: string;
  vendor: string;
  price: number;
  quantity: number;
  imageKey: string;
}

export interface OrderRecord {
  id: string;
  orderCode: string;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  bankName: string;
  virtualAccount: string;
  recipientName: string;
  phone: string;
  deliveryAddress: string;
  driverNotes: string;
  items: OrderLineItem[];
  subtotal: number;
  deliveryFee: number;
  serviceFee: number;
  totalAmount: number;
  driverName: string;
  driverVehicle: string;
  driverPlate: string;
  etaMinutes: number;
  hasReview: boolean;
  createdAtMs: number;
  completedAtText?: string;
}

export interface ReviewRecord {
  id: string;
  orderId: string;
  menuTitle: string;
  rating: number;
  ratingLabel: string;
  comment: string;
  createdAtMs: number;
}

export interface ChatMessage {
  id: string;
  channel: 'cs' | 'driver';
  sender: 'user' | 'agent';
  text: string;
  createdAtMs: number;
}

export interface UserSession {
  mode: 'guest' | 'prototype' | 'firebase';
  uid: string | null;
  name: string;
  email: string;
  phone: string;
  verifiedPhone: boolean;
}
