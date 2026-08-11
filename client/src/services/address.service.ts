import { api } from './api';
import { Address, ApiResponse } from '../types';

export interface CreateAddressData {
  fullName: string;
  phone: string;
  streetAddress: string;
  apartment?: string;
  city: string;
  state: string;
  postalCode: string;
  country?: string;
  addressType?: 'HOME' | 'WORK' | 'OTHER';
  isDefault?: boolean;
}

export const addressService = {
  async getAddresses(): Promise<ApiResponse<Address[]>> {
    const res = await api.get<ApiResponse<Address[]>>('/addresses');
    return res.data;
  },

  async createAddress(data: CreateAddressData): Promise<ApiResponse<Address>> {
    const res = await api.post<ApiResponse<Address>>('/addresses', data);
    return res.data;
  },

  async updateAddress(id: string, data: Partial<CreateAddressData>): Promise<ApiResponse<Address>> {
    const res = await api.put<ApiResponse<Address>>(`/addresses/${id}`, data);
    return res.data;
  },

  async setDefaultAddress(id: string): Promise<ApiResponse<Address>> {
    const res = await api.put<ApiResponse<Address>>(`/addresses/${id}/default`);
    return res.data;
  },

  async deleteAddress(id: string): Promise<ApiResponse<{ message: string }>> {
    const res = await api.delete<ApiResponse<{ message: string }>>(`/addresses/${id}`);
    return res.data;
  },
};
