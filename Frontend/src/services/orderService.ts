import api from './api';
import type {
  ApiResponse,
  CheckoutRequest,
  DashboardSummaryDto,
  OrderDto,
  UpdateOrderStatusRequest,
} from '../types';

export const orderService = {
  async checkout(payload: CheckoutRequest): Promise<OrderDto> {
    const { data } = await api.post<ApiResponse<OrderDto>>('/orders/checkout', payload);
    return data.data;
  },
  async getMyOrders(): Promise<OrderDto[]> {
    const { data } = await api.get<ApiResponse<OrderDto[]>>('/orders/my');
    return data.data;
  },
  async getOrderDetail(id: number): Promise<OrderDto> {
    const { data } = await api.get<ApiResponse<OrderDto>>(`/orders/${id}`);
    return data.data;
  },
  async getAllOrders(): Promise<OrderDto[]> {
    const { data } = await api.get<ApiResponse<OrderDto[]>>('/admin/orders');
    return data.data;
  },
  async updateOrderStatus(id: number, payload: UpdateOrderStatusRequest): Promise<OrderDto> {
    const { data } = await api.patch<ApiResponse<OrderDto>>(`/admin/orders/${id}/status`, payload);
    return data.data;
  },
  async getDashboardSummary(): Promise<DashboardSummaryDto> {
    const { data } = await api.get<ApiResponse<DashboardSummaryDto>>('/admin/dashboard/summary');
    return data.data;
  },
};
