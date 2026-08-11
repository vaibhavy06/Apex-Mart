import { api } from './api';
import { ApiResponse } from '../types';

export interface UserNotification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  linkUrl?: string;
  createdAt: string;
}

export const notificationService = {
  async getNotifications(): Promise<ApiResponse<UserNotification[]> & { unreadCount: number }> {
    const res = await api.get<ApiResponse<UserNotification[]> & { unreadCount: number }>('/notifications');
    return res.data;
  },

  async markAsRead(id: string): Promise<ApiResponse<{ message: string }>> {
    const res = await api.put<ApiResponse<{ message: string }>>(`/notifications/${id}/read`);
    return res.data;
  },

  async markAllAsRead(): Promise<ApiResponse<{ message: string }>> {
    const res = await api.put<ApiResponse<{ message: string }>>('/notifications/read-all');
    return res.data;
  },
};
