import api from './api';
import type { ApiResponse, UserDto } from '../types';

export const customerService = {
  async getAllCustomers(): Promise<UserDto[]> {
    const { data } = await api.get<ApiResponse<UserDto[]>>('/admin/customers');
    return data.data;
  },
  async toggleCustomerStatus(id: number): Promise<UserDto> {
    const { data } = await api.patch<ApiResponse<UserDto>>(`/admin/customers/${id}/toggle`);
    return data.data;
  },
};
