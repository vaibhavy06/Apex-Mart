import { api } from './api';
import { ApiResponse, Order } from '../types';

export interface RazorpayOrderData {
  orderId: string;
  amount: number;
  amountInPaise: number;
  currency: string;
  keyId: string;
  summary: any;
}

export const paymentService = {
  async createRazorpayOrder(params: {
    addressId: string;
    shippingMethod?: 'STANDARD' | 'EXPRESS';
    couponCode?: string;
  }): Promise<ApiResponse<RazorpayOrderData>> {
    const res = await api.post<ApiResponse<RazorpayOrderData>>('/payments/razorpay/create-order', params);
    return res.data;
  },

  async verifyRazorpayPayment(params: {
    razorpayOrderId: string;
    razorpayPaymentId: string;
    razorpaySignature: string;
    addressId: string;
    shippingMethod?: 'STANDARD' | 'EXPRESS';
    couponCode?: string;
  }): Promise<ApiResponse<Order>> {
    const res = await api.post<ApiResponse<Order>>('/payments/razorpay/verify', params);
    return res.data;
  },

  async createStripeIntent(params: {
    addressId: string;
    shippingMethod?: 'STANDARD' | 'EXPRESS';
    couponCode?: string;
  }): Promise<ApiResponse<{ clientSecret: string; intentId: string; amount: number; summary: any }>> {
    const res = await api.post<ApiResponse<{ clientSecret: string; intentId: string; amount: number; summary: any }>>(
      '/payments/stripe/create-intent',
      params
    );
    return res.data;
  },

  async confirmCodOrder(params: {
    addressId: string;
    shippingMethod?: 'STANDARD' | 'EXPRESS';
    couponCode?: string;
  }): Promise<ApiResponse<Order>> {
    const res = await api.post<ApiResponse<Order>>('/payments/cod/confirm', params);
    return res.data;
  },
};
