package com.aquabloom.detox.service;

import com.aquabloom.detox.dto.report.*;
import com.aquabloom.detox.repository.ReportRepository;
import com.aquabloom.detox.service.impl.ReportServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ReportServiceImplTest {

    @Mock
    private ReportRepository reportRepository;

    private ReportServiceImpl reportService;

    @BeforeEach
    void setUp() {
        reportService = new ReportServiceImpl(reportRepository);
    }

    @Test
    void exportAllFourJasperReports_shouldGenerateValidPdfBytes() {
        DailySalesReportDto daily = new DailySalesReportDto();
        daily.setSaleDate("2026-12-17");
        daily.setTotalOrders(2);
        daily.setTotalItemsSold(4);
        daily.setTotalRevenue(new BigDecimal("44.44"));
        daily.setAvgOrderValue(new BigDecimal("22.22"));
        when(reportRepository.callDailySalesReport(any(), any())).thenReturn(List.of(daily));

        MonthlySalesReportDto monthly = new MonthlySalesReportDto();
        monthly.setMonthLabel("2026-12");
        monthly.setMonthName("December");
        monthly.setTotalOrders(3);
        monthly.setTotalItemsSold(9);
        monthly.setTotalRevenue(new BigDecimal("69.40"));
        when(reportRepository.callMonthlySalesReport(any())).thenReturn(List.of(monthly));

        ProductSalesReportDto prod = new ProductSalesReportDto();
        prod.setProductId(1);
        prod.setProductName("Lemon Mint Classic Detox");
        prod.setCategoryName("Citrus Infusions");
        prod.setOrderCount(2);
        prod.setTotalQuantitySold(5);
        prod.setUnitPrice(new BigDecimal("5.99"));
        prod.setTotalRevenue(new BigDecimal("29.95"));
        when(reportRepository.callProductSalesReport(any(), any())).thenReturn(List.of(prod));

        OrderSummaryReportDto order = new OrderSummaryReportDto();
        order.setOrderId(1);
        order.setOrderNumber("ORD-20261217-0001");
        order.setOrderDate("2026-12-17 11:20");
        order.setCustomerName("Su Myat");
        order.setStatus("CONFIRMED");
        order.setPaymentStatus("PENDING");
        order.setTotalItems(3);
        order.setTotalAmount(new BigDecimal("22.47"));
        when(reportRepository.callOrderSummaryReport(any(), any())).thenReturn(List.of(order));

        LocalDate start = LocalDate.of(2026, 12, 1);
        LocalDate end = LocalDate.of(2026, 12, 31);

        assertPdfHeader(reportService.exportDailySalesPdf(start, end));
        assertPdfHeader(reportService.exportMonthlySalesPdf(2026));
        assertPdfHeader(reportService.exportProductSalesPdf(start, end));
        assertPdfHeader(reportService.exportOrderSummaryPdf(start, end));
    }

    private void assertPdfHeader(byte[] pdfBytes) {
        assertNotNull(pdfBytes);
        assertTrue(pdfBytes.length > 500);
        String header = new String(pdfBytes, 0, 5, StandardCharsets.US_ASCII);
        assertEquals("%PDF-", header);
    }
}
