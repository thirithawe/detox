import api from './api';
import type { ApiResponse, NotificationDto } from '../types';

export const notificationService = {
  async getNotifications(): Promise<NotificationDto[]> {
    const { data } = await api.get<ApiResponse<NotificationDto[]>>('/notifications');
    return data.data;
  },
  async getUnreadCount(): Promise<number> {
    const { data } = await api.get<ApiResponse<{ unreadCount: number }>>('/notifications/unread-count');
    return data.data.unreadCount;
  },
  async markAsRead(id: number): Promise<NotificationDto> {
    const { data } = await api.patch<ApiResponse<NotificationDto>>(`/notifications/${id}/read`);
    return data.data;
  },
  async markAllAsRead(): Promise<void> {
    await api.patch('/notifications/read-all');
  },
};
