import api from './api';
import type {
  ApiResponse,
  AuthRequest,
  AuthResponse,
  RegisterRequest,
  UpdateProfileRequest,
  UserDto,
} from '../types';

export const authService = {
  async login(payload: AuthRequest): Promise<AuthResponse> {
    const { data } = await api.post<ApiResponse<AuthResponse>>('/auth/login', payload);
    return data.data;
  },
  async register(payload: RegisterRequest): Promise<AuthResponse> {
    const { data } = await api.post<ApiResponse<AuthResponse>>('/auth/register', payload);
    return data.data;
  },
  async getMe(): Promise<UserDto> {
    const { data } = await api.get<ApiResponse<UserDto>>('/auth/me');
    return data.data;
  },
  async updateProfile(payload: UpdateProfileRequest): Promise<UserDto> {
    const { data } = await api.put<ApiResponse<UserDto>>('/users/profile', payload);
    return data.data;
  },
};
