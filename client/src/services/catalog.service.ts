import { api } from './api';
import { Product, Category, ApiResponse } from '../types';

export interface ProductQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  inStock?: boolean;
  sortBy?: 'featured' | 'price-asc' | 'price-desc' | 'rating' | 'newest';
}

export interface FilterOptionsData {
  brands: string[];
  minPrice: number;
  maxPrice: number;
}

export const catalogService = {
  async getProducts(params?: ProductQueryParams): Promise<ApiResponse<Product[]>> {
    const res = await api.get<ApiResponse<Product[]>>('/products', { params });
    return res.data;
  },

  async getProductBySlug(slug: string): Promise<ApiResponse<Product & { relatedProducts?: Product[] }>> {
    const res = await api.get<ApiResponse<Product & { relatedProducts?: Product[] }>>(`/products/${slug}`);
    return res.data;
  },

  async getFeaturedProducts(limit = 8): Promise<ApiResponse<Product[]>> {
    const res = await api.get<ApiResponse<Product[]>>('/products/featured', { params: { limit } });
    return res.data;
  },

  async getTrendingProducts(limit = 8): Promise<ApiResponse<Product[]>> {
    const res = await api.get<ApiResponse<Product[]>>('/products/trending', { params: { limit } });
    return res.data;
  },

  async getCategories(): Promise<ApiResponse<Category[]>> {
    const res = await api.get<ApiResponse<Category[]>>('/categories');
    return res.data;
  },

  async getCategoryBySlug(slug: string): Promise<ApiResponse<Category>> {
    const res = await api.get<ApiResponse<Category>>(`/categories/${slug}`);
    return res.data;
  },

  async getFilterOptions(category?: string): Promise<ApiResponse<FilterOptionsData>> {
    const res = await api.get<ApiResponse<FilterOptionsData>>('/products/filters', { params: { category } });
    return res.data;
  },
};
