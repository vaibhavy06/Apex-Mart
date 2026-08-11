import { api } from './api';
import { Cart, ApiResponse } from '../types';

export const cartService = {
  async getCart(): Promise<ApiResponse<Cart>> {
    const res = await api.get<ApiResponse<Cart>>('/cart');
    return res.data;
  },

  async addItem(productId: string, variantId?: string | null, quantity = 1): Promise<ApiResponse<Cart>> {
    const res = await api.post<ApiResponse<Cart>>('/cart/items', {
      productId,
      variantId,
      quantity,
    });
    return res.data;
  },

  async updateItem(cartItemId: string, quantity: number): Promise<ApiResponse<Cart>> {
    const res = await api.put<ApiResponse<Cart>>(`/cart/items/${cartItemId}`, { quantity });
    return res.data;
  },

  async removeItem(cartItemId: string): Promise<ApiResponse<Cart>> {
    const res = await api.delete<ApiResponse<Cart>>(`/cart/items/${cartItemId}`);
    return res.data;
  },

  async clearCart(): Promise<ApiResponse<Cart>> {
    const res = await api.delete<ApiResponse<Cart>>('/cart/clear');
    return res.data;
  },

  async applyCoupon(code: string): Promise<ApiResponse<Cart>> {
    const res = await api.post<ApiResponse<Cart>>('/cart/coupon', { code });
    return res.data;
  },

  async removeCoupon(): Promise<ApiResponse<Cart>> {
    const res = await api.delete<ApiResponse<Cart>>('/cart/coupon');
    return res.data;
  },

  async syncCart(items: Array<{ productId: string; variantId?: string | null; quantity: number }>): Promise<ApiResponse<Cart>> {
    const res = await api.post<ApiResponse<Cart>>('/cart/sync', { items });
    return res.data;
  },
};
