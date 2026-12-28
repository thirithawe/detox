import api from './api';
import type {
  ApiResponse,
  DailySalesReportDto,
  MonthlySalesReportDto,
  OrderSummaryReportDto,
  ProductSalesReportDto,
  ReportType,
} from '../types';

export interface ReportFilterParams {
  startDate?: string;
  endDate?: string;
  year?: number;
}

export const reportService = {
  async getDailySales(startDate?: string, endDate?: string): Promise<DailySalesReportDto[]> {
    const { data } = await api.get<ApiResponse<DailySalesReportDto[]>>('/admin/reports/daily', {
      params: { startDate: startDate || undefined, endDate: endDate || undefined },
    });
    return data.data;
  },

  async getMonthlySales(year?: number): Promise<MonthlySalesReportDto[]> {
    const { data } = await api.get<ApiResponse<MonthlySalesReportDto[]>>('/admin/reports/monthly', {
      params: { year: year || undefined },
    });
    return data.data;
  },

  async getProductSales(startDate?: string, endDate?: string): Promise<ProductSalesReportDto[]> {
    const { data } = await api.get<ApiResponse<ProductSalesReportDto[]>>('/admin/reports/products', {
      params: { startDate: startDate || undefined, endDate: endDate || undefined },
    });
    return data.data;
  },

  async getOrderSummary(startDate?: string, endDate?: string): Promise<OrderSummaryReportDto[]> {
    const { data } = await api.get<ApiResponse<OrderSummaryReportDto[]>>('/admin/reports/orders', {
      params: { startDate: startDate || undefined, endDate: endDate || undefined },
    });
    return data.data;
  },

  async fetchPdfBlob(
    reportType: ReportType,
    params: ReportFilterParams,
    inline = false
  ): Promise<Blob> {
    const endpointMap: Record<ReportType, string> = {
      daily: '/admin/reports/daily/pdf',
      monthly: '/admin/reports/monthly/pdf',
      products: '/admin/reports/products/pdf',
      orders: '/admin/reports/orders/pdf',
    };

    const response = await api.get<Blob>(endpointMap[reportType], {
      params: { ...params, inline },
      responseType: 'blob',
    });

    return new Blob([response.data], { type: 'application/pdf' });
  },
};
