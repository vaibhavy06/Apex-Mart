import { api } from './api';
import { User, ApiResponse } from '../types';

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  phoneNumber?: string;
  role?: 'CUSTOMER' | 'SELLER';
  storeName?: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface AuthResponseData {
  user: User;
  accessToken: string;
}

export const authService = {
  async register(payload: RegisterPayload): Promise<ApiResponse<AuthResponseData>> {
    const res = await api.post<ApiResponse<AuthResponseData>>('/auth/register', payload);
    return res.data;
  },

  async login(payload: LoginPayload): Promise<ApiResponse<AuthResponseData>> {
    const res = await api.post<ApiResponse<AuthResponseData>>('/auth/login', payload);
    return res.data;
  },

  async logout(): Promise<void> {
    try {
      await api.post('/auth/logout');
    } catch {
      // ignore
    }
  },

  async getMe(): Promise<ApiResponse<User>> {
    const res = await api.get<ApiResponse<User>>('/auth/me');
    return res.data;
  },

  async updateProfile(payload: Partial<User>): Promise<ApiResponse<User>> {
    const res = await api.put<ApiResponse<User>>('/auth/profile', payload);
    return res.data;
  },

  async changePassword(currentPassword: string, newPassword: string): Promise<ApiResponse<{ message: string }>> {
    const res = await api.put<ApiResponse<{ message: string }>>('/auth/change-password', {
      currentPassword,
      newPassword,
    });
    return res.data;
  },

  async forgotPassword(email: string): Promise<ApiResponse<{ message: string; demoResetToken?: string }>> {
    const res = await api.post('/auth/forgot-password', { email });
    return res.data;
  },

  async resetPassword(token: string, newPassword: string): Promise<ApiResponse<{ message: string }>> {
    const res = await api.post('/auth/reset-password', { token, newPassword });
    return res.data;
  },
};
