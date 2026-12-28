import api from './api';
import type { ApiResponse, CategoryDto, CategoryRequest } from '../types';

export const categoryService = {
  async getActiveCategories(): Promise<CategoryDto[]> {
    const { data } = await api.get<ApiResponse<CategoryDto[]>>('/categories');
    return data.data;
  },
  async getAllCategories(): Promise<CategoryDto[]> {
    const { data } = await api.get<ApiResponse<CategoryDto[]>>('/admin/categories');
    return data.data;
  },
  async createCategory(payload: CategoryRequest): Promise<CategoryDto> {
    const { data } = await api.post<ApiResponse<CategoryDto>>('/admin/categories', payload);
    return data.data;
  },
  async updateCategory(id: number, payload: CategoryRequest): Promise<CategoryDto> {
    const { data } = await api.put<ApiResponse<CategoryDto>>(`/admin/categories/${id}`, payload);
    return data.data;
  },
  async toggleCategory(id: number): Promise<CategoryDto> {
    const { data } = await api.patch<ApiResponse<CategoryDto>>(`/admin/categories/${id}/toggle`);
    return data.data;
  },
};
