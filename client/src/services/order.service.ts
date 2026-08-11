import { api } from './api';
import { Order, ApiResponse } from '../types';

export const orderService = {
  async getUserOrders(params?: { page?: number; limit?: number; status?: string }): Promise<ApiResponse<Order[]>> {
    const res = await api.get<ApiResponse<Order[]>>('/orders', { params });
    return res.data;
  },

  async getOrderByNumber(orderNumber: string): Promise<ApiResponse<Order>> {
    const res = await api.get<ApiResponse<Order>>(`/orders/${orderNumber}`);
    return res.data;
  },

  async cancelOrder(orderId: string, reason: string): Promise<ApiResponse<Order>> {
    const res = await api.put<ApiResponse<Order>>(`/orders/${orderId}/cancel`, { reason });
    return res.data;
  },

  async getInvoice(orderNumber: string): Promise<ApiResponse<any>> {
    const res = await api.get<ApiResponse<any>>(`/orders/${orderNumber}/invoice`);
    return res.data;
  },
};
