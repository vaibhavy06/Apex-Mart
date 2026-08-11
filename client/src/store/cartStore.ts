import { create } from 'zustand';
import { Product, ProductVariant, Coupon } from '../types';

export interface CartItemStore {
  productId: string;
  variantId?: string | null;
  product: Product;
  variant?: ProductVariant | null;
  quantity: number;
  price: number;
}

interface CartState {
  items: CartItemStore[];
  appliedCoupon: Coupon | null;
  isOpen: boolean;
  addItem: (product: Product, quantity?: number, variant?: ProductVariant | null) => void;
  removeItem: (productId: string, variantId?: string | null) => void;
  updateQuantity: (productId: string, quantity: number, variantId?: string | null) => void;
  clearCart: () => void;
  applyCoupon: (coupon: Coupon) => void;
  removeCoupon: () => void;
  setIsOpen: (isOpen: boolean) => void;
  getSubtotal: () => number;
  getDiscountAmount: () => number;
  getShippingFee: () => number;
  getTaxAmount: () => number;
  getTotal: () => number;
  getTotalItemCount: () => number;
}

const savedCart = localStorage.getItem('guest_cart');

export const useCartStore = create<CartState>((set, get) => ({
  items: savedCart ? JSON.parse(savedCart) : [],
  appliedCoupon: null,
  isOpen: false,

  addItem: (product, quantity = 1, variant = null) => {
    set((state) => {
      const existingIndex = state.items.findIndex(
        (item) => item.productId === product.id && item.variantId === (variant?.id || null)
      );

      let updatedItems: CartItemStore[];
      const price = variant?.discountPrice || variant?.price || product.discountPrice || product.price;

      if (existingIndex > -1) {
        updatedItems = [...state.items];
        updatedItems[existingIndex].quantity += quantity;
      } else {
        updatedItems = [
          ...state.items,
          {
            productId: product.id,
            variantId: variant?.id || null,
            product,
            variant,
            quantity,
            price,
          },
        ];
      }

      localStorage.setItem('guest_cart', JSON.stringify(updatedItems));
      return { items: updatedItems };
    });
  },

  removeItem: (productId, variantId = null) => {
    set((state) => {
      const updatedItems = state.items.filter(
        (item) => !(item.productId === productId && item.variantId === variantId)
      );
      localStorage.setItem('guest_cart', JSON.stringify(updatedItems));
      return { items: updatedItems };
    });
  },

  updateQuantity: (productId, quantity, variantId = null) => {
    set((state) => {
      if (quantity <= 0) {
        const updatedItems = state.items.filter(
          (item) => !(item.productId === productId && item.variantId === variantId)
        );
        localStorage.setItem('guest_cart', JSON.stringify(updatedItems));
        return { items: updatedItems };
      }

      const updatedItems = state.items.map((item) => {
        if (item.productId === productId && item.variantId === variantId) {
          return { ...item, quantity };
        }
        return item;
      });

      localStorage.setItem('guest_cart', JSON.stringify(updatedItems));
      return { items: updatedItems };
    });
  },

  clearCart: () => {
    localStorage.removeItem('guest_cart');
    set({ items: [], appliedCoupon: null });
  },

  applyCoupon: (coupon) => set({ appliedCoupon: coupon }),
  removeCoupon: () => set({ appliedCoupon: null }),
  setIsOpen: (isOpen) => set({ isOpen }),

  getSubtotal: () => {
    return get().items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  },

  getDiscountAmount: () => {
    const subtotal = get().getSubtotal();
    const coupon = get().appliedCoupon;
    if (!coupon) return 0;

    if (coupon.minOrderValue && subtotal < coupon.minOrderValue) {
      return 0;
    }

    let discount = 0;
    if (coupon.discountType === 'PERCENTAGE') {
      discount = (subtotal * coupon.discountValue) / 100;
      if (coupon.maxDiscount && discount > coupon.maxDiscount) {
        discount = coupon.maxDiscount;
      }
    } else {
      discount = coupon.discountValue;
    }

    return Math.min(discount, subtotal);
  },

  getShippingFee: () => {
    const subtotal = get().getSubtotal();
    if (subtotal === 0 || subtotal >= 500) return 0; // Free delivery over ₹500
    return 40;
  },

  getTaxAmount: () => {
    const subtotal = get().getSubtotal() - get().getDiscountAmount();
    return Math.round(subtotal * 0.05); // 5% GST estimate
  },

  getTotal: () => {
    const subtotal = get().getSubtotal();
    if (subtotal === 0) return 0;
    const discount = get().getDiscountAmount();
    const shipping = get().getShippingFee();
    const tax = get().getTaxAmount();
    return subtotal - discount + shipping + tax;
  },

  getTotalItemCount: () => {
    return get().items.reduce((count, item) => count + item.quantity, 0);
  },
}));
