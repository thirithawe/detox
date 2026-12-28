export type Role = 'ADMIN' | 'CUSTOMER';

export type OrderStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'PREPARING'
  | 'OUT_FOR_DELIVERY'
  | 'DELIVERED'
  | 'CANCELLED';

export type PaymentMethod = 'COD';
export type PaymentStatus = 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED';
export type ColorMode = 'LIGHT' | 'DARK' | 'NIGHT';
export type LanguageCode = 'en' | 'my';
export type ReportType = 'daily' | 'monthly' | 'products' | 'orders';

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  timestamp: string;
}

export interface UserDto {
  id: number;
  name: string;
  email: string;
  phone?: string | null;
  role: Role;
  profileImage?: string | null;
  isActive: boolean;
  createdAt: string;
}

export interface AuthRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  phone?: string;
  profileImage?: string;
}

export interface AuthResponse {
  token: string;
  tokenType: string;
  user: UserDto;
}

export interface UpdateProfileRequest {
  name: string;
  phone?: string;
  profileImage?: string;
}

export interface CategoryDto {
  id: number;
  name: string;
  description?: string | null;
  isActive: boolean;
  createdAt: string;
}

export interface CategoryRequest {
  name: string;
  description?: string;
  isActive?: boolean;
}

export interface ProductDto {
  id: number;
  categoryId: number;
  categoryName: string;
  name: string;
  description?: string | null;
  price: number;
  stock: number;
  imageUrl?: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ProductRequest {
  categoryId: number;
  name: string;
  description?: string;
  price: number;
  stock: number;
  imageUrl?: string;
  isActive?: boolean;
}

export interface CartItemDto {
  id: number;
  productId: number;
  productName: string;
  categoryName: string;
  imageUrl?: string | null;
  unitPrice: number;
  quantity: number;
  availableStock: number;
  subtotal: number;
}

export interface CartDto {
  cartId: number | null;
  items: CartItemDto[];
  totalQuantity: number;
  totalAmount: number;
}

export interface CheckoutRequest {
  receiverName: string;
  receiverPhone: string;
  shippingAddress: string;
}

export interface OrderItemDto {
  id: number;
  productId: number;
  productName: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface OrderStatusHistoryDto {
  id: number;
  oldStatus?: OrderStatus | null;
  newStatus: OrderStatus;
  updatedByName: string;
  remarks?: string | null;
  createdAt: string;
}

export interface OrderDto {
  id: number;
  orderNumber: string;
  userId: number;
  customerName: string;
  customerEmail: string;
  totalAmount: number;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  paymentDate?: string | null;
  receiverName: string;
  receiverPhone: string;
  shippingAddress: string;
  orderDate: string;
  items: OrderItemDto[];
  statusHistory: OrderStatusHistoryDto[];
}

export interface UpdateOrderStatusRequest {
  status: OrderStatus;
  remarks?: string;
}

export interface NotificationDto {
  id: number;
  userId: number;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  createdAt: string;
}

export interface DashboardSummaryDto {
  totalCustomers: number;
  totalActiveProducts: number;
  lowStockProducts: number;
  totalActiveOrders: number;
  pendingOrders: number;
  totalRevenue: number;
}

export interface ThemeDto {
  id: number;
  code: string;
  name: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  bgLight: string;
  textLight: string;
}

export interface UserSettingDto {
  id?: number;
  userId?: number;
  themeId: number;
  theme?: ThemeDto;
  colorMode: ColorMode;
  language: LanguageCode;
  notificationsEnabled: boolean;
}

export interface UpdateUserSettingRequest {
  themeId?: number;
  colorMode?: ColorMode;
  language?: LanguageCode;
  notificationsEnabled?: boolean;
}

export interface DailySalesReportDto {
  saleDate: string;
  totalOrders: number;
  totalItemsSold: number;
  totalRevenue: number;
  avgOrderValue: number;
}

export interface MonthlySalesReportDto {
  salesYear: number;
  salesMonth: number;
  monthLabel: string;
  monthName: string;
  totalOrders: number;
  totalItemsSold: number;
  totalRevenue: number;
}

export interface ProductSalesReportDto {
  productId: number;
  productName: string;
  categoryName: string;
  totalQuantitySold: number;
  unitPrice: number;
  totalRevenue: number;
  orderCount: number;
}

export interface OrderSummaryReportDto {
  orderId: number;
  orderNumber: string;
  orderDate: string;
  customerName: string;
  receiverName: string;
  receiverPhone: string;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  totalItems: number;
  totalAmount: number;
}
