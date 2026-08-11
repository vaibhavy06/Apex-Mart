import { api } from './api';
import { Address, CartItem, ApiResponse } from '../types';

export interface CheckoutSummaryData {
  cartId: string;
  address: Address;
  items: CartItem[];
  itemCount: number;
  shippingMethod: 'STANDARD' | 'EXPRESS';
  estimatedDeliveryDate: string;
  breakdown: {
    subtotal: number;
    discount: number;
    appliedCoupon?: any;
    baseShipping: number;
    expressSurcharge: number;
    shippingFee: number;
    tax: number;
    total: number;
  };
}

export const checkoutService = {
  async getCheckoutSummary(params: {
    addressId: string;
    shippingMethod?: 'STANDARD' | 'EXPRESS';
    couponCode?: string;
  }): Promise<ApiResponse<CheckoutSummaryData>> {
    const res = await api.post<ApiResponse<CheckoutSummaryData>>('/checkout/summary', params);
    return res.data;
  },
};
