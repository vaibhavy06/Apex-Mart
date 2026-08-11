import { api } from './api';
import { Review, ApiResponse } from '../types';

export interface CreateReviewData {
  productId: string;
  rating: number;
  title: string;
  comment: string;
  images?: string[];
}

export const reviewService = {
  async getProductReviews(productId: string, page = 1, limit = 10): Promise<ApiResponse<Review[]>> {
    const res = await api.get<ApiResponse<Review[]>>(`/reviews/product/${productId}`, {
      params: { page, limit },
    });
    return res.data;
  },

  async createReview(data: CreateReviewData): Promise<ApiResponse<Review>> {
    const res = await api.post<ApiResponse<Review>>('/reviews', data);
    return res.data;
  },

  async updateReview(id: string, data: Partial<CreateReviewData>): Promise<ApiResponse<Review>> {
    const res = await api.put<ApiResponse<Review>>(`/reviews/${id}`, data);
    return res.data;
  },

  async deleteReview(id: string): Promise<ApiResponse<{ message: string }>> {
    const res = await api.delete<ApiResponse<{ message: string }>>(`/reviews/${id}`);
    return res.data;
  },

  async markHelpful(id: string): Promise<ApiResponse<{ helpfulCount: number }>> {
    const res = await api.post<ApiResponse<{ helpfulCount: number }>>(`/reviews/${id}/helpful`);
    return res.data;
  },
};
