import api from './api';
import type { ApiResponse, ThemeDto, UpdateUserSettingRequest, UserDto, UserSettingDto } from '../types';

export const settingService = {
  async getThemes(): Promise<ThemeDto[]> {
    const { data } = await api.get<ApiResponse<ThemeDto[]>>('/themes');
    return data.data;
  },
  async getMySettings(): Promise<UserSettingDto> {
    const { data } = await api.get<ApiResponse<UserSettingDto>>('/settings');
    return data.data;
  },
  async updateMySettings(payload: UpdateUserSettingRequest): Promise<UserSettingDto> {
    const { data } = await api.put<ApiResponse<UserSettingDto>>('/settings', payload);
    return data.data;
  },
  async uploadProfileOnRegister(file: File): Promise<string> {
    const formData = new FormData();
    formData.append('file', file);
    const { data } = await api.post<ApiResponse<{ url: string }>>('/auth/upload-profile', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data.data.url;
  },
  async uploadMyProfileImage(file: File): Promise<UserDto> {
    const formData = new FormData();
    formData.append('file', file);
    const { data } = await api.post<ApiResponse<UserDto>>('/users/profile/image', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data.data;
  },
};
