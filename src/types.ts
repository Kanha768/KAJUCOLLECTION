export type DressSize = 'S' | 'M' | 'L' | 'XL';

export const DRESS_SIZES: DressSize[] = ['S', 'M', 'L', 'XL'];

export type SortOption =
  | 'relevance'
  | 'price_asc'
  | 'price_desc'
  | 'top_rated';

export interface Category {
  id: string;
  name: string;
  imageUrl: string;
  createdAt?: unknown;
}

export interface Banner {
  id: string;
  title: string;
  imageUrl: string;
  imageUrls?: string[];
  targetCategory: string;
  active: boolean;
  createdAt?: unknown;
}

export interface Product {
  id: string;
  category: string;
  title: string;
  originalPrice: number;
  offerPrice: number;
  rating: number;
  imageUrl: string;
  imageUrls?: string[];
  description?: string;
  fabric?: string;
  reviewCount?: number;
  createdAt?: unknown;
}

export interface Coupon {
  id: string;
  code: string;
  discountPercent: number;
  applicableCategory: string;
  createdAt?: unknown;
}

export interface CartItem {
  key: string;
  product: Product;
  size: DressSize;
  quantity: number;
}

export type PaymentMode = 'Cash on Delivery' | 'Pay Online via UPI' | 'UPI';

export type OrderStatus = 'Pending' | 'Shipped' | 'Delivered';

export interface OrderItem {
  productId: string;
  title: string;
  category: string;
  size: DressSize;
  quantity: number;
  unitPrice: number;
  imageUrl: string;
}

export interface Order {
  id: string;
  userId?: string | null;
  userEmail?: string | null;
  customerName: string;
  whatsappNumber: string;
  address: string;
  houseStreet?: string;
  city?: string;
  state?: string;
  pinCode: string;
  paymentMode: PaymentMode;
  items: OrderItem[];
  subtotal: number;
  discountAmount: number;
  couponCode: string | null;
  totalAmount: number;
  status: OrderStatus;
  createdAt?: unknown;
}
