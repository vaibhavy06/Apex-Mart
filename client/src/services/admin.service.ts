import { api } from './api';
import { ApiResponse, Role } from '../types';

export interface AdminMetrics {
  totalRevenue: number;
  totalOrders: number;
  totalCustomers: number;
  totalProducts: number;
  lowStockCount: number;
}

export interface SalesAnalyticsPoint {
  date: string;
  revenue: number;
  orders: number;
}

export interface PlatformUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  avatarUrl?: string;
  createdAt: string;
  _count: {
    orders: number;
    reviews: number;
  };
  sellerProfile?: {
    id: string;
    storeName: string;
    rating: number;
  };
}

export const adminService = {
  async getMetrics(): Promise<ApiResponse<AdminMetrics>> {
    const res = await api.get<ApiResponse<AdminMetrics>>('/admin/metrics');
    return res.data;
  },

  async getSalesAnalytics(days = 7): Promise<ApiResponse<SalesAnalyticsPoint[]>> {
    const res = await api.get<ApiResponse<SalesAnalyticsPoint[]>>('/admin/sales-analytics', {
      params: { days },
    });
    return res.data;
  },

  async getAllUsers(): Promise<ApiResponse<PlatformUser[]>> {
    const res = await api.get<ApiResponse<PlatformUser[]>>('/admin/users');
    return res.data;
  },

  async updateUserRole(userId: string, role: Role): Promise<ApiResponse<any>> {
    const res = await api.put<ApiResponse<any>>(`/admin/users/${userId}/role`, { role });
    return res.data;
  },

  async getAllCoupons(): Promise<ApiResponse<any[]>> {
    const res = await api.get<ApiResponse<any[]>>('/admin/coupons');
    return res.data;
  },

  async createCoupon(data: {
    code: string;
    description: string;
    discountType: 'PERCENTAGE' | 'FIXED';
    discountValue: number;
    minOrderValue?: number;
    maxDiscount?: number;
    validUntil: string;
    usageLimit?: number;
  }): Promise<ApiResponse<any>> {
    const res = await api.post<ApiResponse<any>>('/admin/coupons', data);
    return res.data;
  },
};
