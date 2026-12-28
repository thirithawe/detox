import api from './api';
import type { ApiResponse, ProductDto, ProductRequest } from '../types';

export interface ProductSearchParams {
  keyword?: string;
  categoryId?: number;
}

export const productService = {
  async getActiveProducts(params: ProductSearchParams = {}): Promise<ProductDto[]> {
    const { data } = await api.get<ApiResponse<ProductDto[]>>('/products', { params });
    return data.data;
  },
  async getProductById(id: number | string): Promise<ProductDto> {
    const { data } = await api.get<ApiResponse<ProductDto>>(`/products/${id}`);
    return data.data;
  },
  async getAllProducts(): Promise<ProductDto[]> {
    const { data } = await api.get<ApiResponse<ProductDto[]>>('/admin/products');
    return data.data;
  },
  async createProduct(payload: ProductRequest): Promise<ProductDto> {
    const { data } = await api.post<ApiResponse<ProductDto>>('/admin/products', payload);
    return data.data;
  },
  async updateProduct(id: number, payload: ProductRequest): Promise<ProductDto> {
    const { data } = await api.put<ApiResponse<ProductDto>>(`/admin/products/${id}`, payload);
    return data.data;
  },
  async toggleProduct(id: number): Promise<ProductDto> {
    const { data } = await api.patch<ApiResponse<ProductDto>>(`/admin/products/${id}/toggle`);
    return data.data;
  },
  async uploadProductImage(file: File): Promise<string> {
    const formData = new FormData();
    formData.append('file', file);
    const { data } = await api.post<ApiResponse<{ url: string }>>(
      '/admin/products/upload-image',
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    );
    return data.data.url;
  },
};
