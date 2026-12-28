package com.aquabloom.detox.service;

import com.aquabloom.detox.dto.report.*;

import java.time.LocalDate;
import java.util.List;

public interface ReportService {
    List<DailySalesReportDto> getDailySalesReport(LocalDate startDate, LocalDate endDate);
    byte[] exportDailySalesPdf(LocalDate startDate, LocalDate endDate);

    List<MonthlySalesReportDto> getMonthlySalesReport(Integer year);
    byte[] exportMonthlySalesPdf(Integer year);

    List<ProductSalesReportDto> getProductSalesReport(LocalDate startDate, LocalDate endDate);
    byte[] exportProductSalesPdf(LocalDate startDate, LocalDate endDate);

    List<OrderSummaryReportDto> getOrderSummaryReport(LocalDate startDate, LocalDate endDate);
    byte[] exportOrderSummaryPdf(LocalDate startDate, LocalDate endDate);
}
