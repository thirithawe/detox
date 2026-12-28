import api from './api';
import type { ApiResponse, CartDto } from '../types';

export const cartService = {
  async getCart(): Promise<CartDto> {
    const { data } = await api.get<ApiResponse<CartDto>>('/cart');
    return data.data;
  },
  async addItem(productId: number, quantity = 1): Promise<CartDto> {
    const { data } = await api.post<ApiResponse<CartDto>>('/cart/items', { productId, quantity });
    return data.data;
  },
  async updateItemQuantity(itemId: number, quantity: number): Promise<CartDto> {
    const { data } = await api.put<ApiResponse<CartDto>>(`/cart/items/${itemId}`, { quantity });
    return data.data;
  },
  async removeItem(itemId: number): Promise<CartDto> {
    const { data } = await api.delete<ApiResponse<CartDto>>(`/cart/items/${itemId}`);
    return data.data;
  },
  async clearCart(): Promise<void> {
    await api.delete('/cart');
  },
};
