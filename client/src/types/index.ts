export type Role = 'CUSTOMER' | 'SELLER' | 'ADMIN';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  avatarUrl?: string;
  phoneNumber?: string;
  isEmailVerified: boolean;
  createdAt: string;
  sellerProfile?: SellerProfile;
}

export interface SellerProfile {
  id: string;
  userId: string;
  storeName: string;
  storeDescription?: string;
  storeLogo?: string;
  storeBanner?: string;
  gstin?: string;
  isVerified: boolean;
  rating: number;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  imageUrl?: string;
  iconName?: string;
  parentId?: string | null;
  children?: Category[];
  _count?: {
    products: number;
  };
}

export interface ProductVariant {
  id: string;
  productId: string;
  sku: string;
  title: string; // e.g. "Space Gray / 256GB"
  price: number;
  discountPrice?: number | null;
  stock: number;
  attributes: Record<string, string>; // { color: 'Space Gray', storage: '256GB' }
  imageUrl?: string;
}

export interface ProductImage {
  id: string;
  url: string;
  altText?: string;
  isPrimary: boolean;
  order: number;
}

export interface Product {
  id: string;
  title: string;
  slug: string;
  description: string;
  shortDescription?: string;
  brand: string;
  price: number;
  discountPrice?: number | null;
  discountPercentage?: number | null;
  rating: number;
  numReviews: number;
  stock: number;
  isFeatured: boolean;
  isTrending: boolean;
  categoryId: string;
  category?: Category;
  sellerId: string;
  seller?: {
    id: string;
    storeName: string;
    rating?: number;
    storeDescription?: string;
    storeLogo?: string;
    isVerified?: boolean;
  };
  images: ProductImage[];
  variants?: ProductVariant[];
  tags: string[];
  specs?: Record<string, string>;
  createdAt: string;
}

export interface CartItem {
  id: string;
  productId: string;
  variantId?: string | null;
  product: Product;
  variant?: ProductVariant | null;
  quantity: number;
  price: number;
}

export interface Cart {
  items: CartItem[];
  subtotal: number;
  discount: number;
  shipping: number;
  tax: number;
  total: number;
  appliedCoupon?: Coupon | null;
}

export interface Coupon {
  code: string;
  discountType: 'PERCENTAGE' | 'FIXED';
  discountValue: number;
  minOrderValue?: number;
  maxDiscount?: number;
}

export interface Address {
  id: string;
  userId: string;
  fullName: string;
  phone: string;
  streetAddress: string;
  apartment?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
  addressType: 'HOME' | 'WORK' | 'OTHER';
}

export type OrderStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'PACKED'
  | 'SHIPPED'
  | 'OUT_FOR_DELIVERY'
  | 'DELIVERED'
  | 'CANCELLED'
  | 'RETURNED';

export type PaymentMethod = 'CARD' | 'UPI' | 'NETBANKING' | 'COD' | 'WALLET';
export type PaymentStatus = 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED';

export interface OrderItem {
  id: string;
  productId: string;
  variantId?: string | null;
  product?: Product;
  title?: string;
  sku?: string;
  imageUrl?: string | null;
  quantity: number;
  price: number;
  total: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  user?: User;
  status: OrderStatus;
  items: OrderItem[];
  shippingAddress: Address;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  subtotal: number;
  discount: number;
  shippingFee: number;
  tax: number;
  totalAmount: number;
  carrier?: string;
  trackingNumber?: string;
  estimatedDelivery?: string;
  cancelReason?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Review {
  id: string;
  productId: string;
  userId: string;
  user: {
    id: string;
    name: string;
    avatarUrl?: string;
  };
  rating: number;
  title: string;
  comment: string;
  isVerifiedPurchase: boolean;
  helpfulCount: number;
  images?: string[];
  createdAt: string;
}

export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data: T;
  pagination?: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}
