import { api } from './api';
import { Product, ApiResponse } from '../types';

export interface WishlistItemData {
  id: string;
  productId: string;
  product: Product;
  createdAt: string;
}

export const wishlistService = {
  async getWishlist(): Promise<ApiResponse<WishlistItemData[]>> {
    const res = await api.get<ApiResponse<WishlistItemData[]>>('/wishlist');
    return res.data;
  },

  async toggleWishlist(productId: string): Promise<{ success: boolean; inWishlist: boolean; message: string }> {
    const res = await api.post<{ success: boolean; inWishlist: boolean; message: string }>(`/wishlist/toggle/${productId}`);
    return res.data;
  },

  async moveToCart(productId: string): Promise<ApiResponse<{ message: string }>> {
    const res = await api.post<ApiResponse<{ message: string }>>(`/wishlist/move-to-cart/${productId}`);
    return res.data;
  },
};
