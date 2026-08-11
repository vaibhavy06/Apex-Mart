import { api } from './api';
import { Product, ApiResponse, Order } from '../types';

export interface SellerDashboardData {
  profile: {
    id: string;
    storeName: string;
    storeDescription?: string;
    storeLogo?: string;
    rating: number;
  };
  metrics: {
    totalSales: number;
    totalOrders: number;
    activeProducts: number;
    storeRating: number;
  };
}

export const sellerService = {
  async getDashboard(): Promise<ApiResponse<SellerDashboardData>> {
    const res = await api.get<ApiResponse<SellerDashboardData>>('/seller/dashboard');
    return res.data;
  },

  async getProducts(): Promise<ApiResponse<Product[]>> {
    const res = await api.get<ApiResponse<Product[]>>('/seller/products');
    return res.data;
  },

  async createProduct(data: any): Promise<ApiResponse<Product>> {
    const res = await api.post<ApiResponse<Product>>('/seller/products', data);
    return res.data;
  },

  async updateProduct(id: string, data: any): Promise<ApiResponse<Product>> {
    const res = await api.put<ApiResponse<Product>>(`/seller/products/${id}`, data);
    return res.data;
  },

  async deleteProduct(id: string): Promise<ApiResponse<{ message: string }>> {
    const res = await api.delete<ApiResponse<{ message: string }>>(`/seller/products/${id}`);
    return res.data;
  },

  async getOrders(): Promise<ApiResponse<Order[]>> {
    const res = await api.get<ApiResponse<Order[]>>('/seller/orders');
    return res.data;
  },

  async updateOrderStatus(orderId: string, status: string): Promise<ApiResponse<any>> {
    const res = await api.put<ApiResponse<any>>(`/orders/${orderId}/status`, { status });
    return res.data;
  },
};
