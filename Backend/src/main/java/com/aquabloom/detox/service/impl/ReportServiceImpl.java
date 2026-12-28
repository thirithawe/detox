package com.aquabloom.detox.service.impl;

import com.aquabloom.detox.dto.report.*;
import com.aquabloom.detox.repository.ReportRepository;
import com.aquabloom.detox.service.ReportService;
import net.sf.jasperreports.engine.*;
import net.sf.jasperreports.engine.data.JRBeanCollectionDataSource;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Service;

import java.io.InputStream;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class ReportServiceImpl implements ReportService {

    private static final DateTimeFormatter GENERATED_FMT = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm");

    private final ReportRepository reportRepository;
    private final Map<String, JasperReport> compiledReportCache = new ConcurrentHashMap<>();

    public ReportServiceImpl(ReportRepository reportRepository) {
        this.reportRepository = reportRepository;
    }

    @Override
    public List<DailySalesReportDto> getDailySalesReport(LocalDate startDate, LocalDate endDate) {
        return reportRepository.callDailySalesReport(startDate, endDate);
    }

    @Override
    public byte[] exportDailySalesPdf(LocalDate startDate, LocalDate endDate) {
        List<DailySalesReportDto> rows = getDailySalesReport(startDate, endDate);
        Map<String, Object> params = baseParams("Daily Sales Report", formatDateRange(startDate, endDate));
        params.put("GRAND_TOTAL_ORDERS", rows.stream().mapToInt(DailySalesReportDto::getTotalOrders).sum());
        params.put("GRAND_TOTAL_ITEMS", rows.stream().mapToInt(DailySalesReportDto::getTotalItemsSold).sum());
        params.put("GRAND_TOTAL_REVENUE", rows.stream()
                .map(DailySalesReportDto::getTotalRevenue)
                .reduce(BigDecimal.ZERO, BigDecimal::add));

        return exportPdf("jasper_reports/daily_sales_report.jrxml", params, rows);
    }

    @Override
    public List<MonthlySalesReportDto> getMonthlySalesReport(Integer year) {
        return reportRepository.callMonthlySalesReport(year);
    }

    @Override
    public byte[] exportMonthlySalesPdf(Integer year) {
        int targetYear = year != null ? year : LocalDate.now().getYear();
        List<MonthlySalesReportDto> rows = getMonthlySalesReport(targetYear);
        Map<String, Object> params = baseParams("Monthly Sales Report", "Year: " + targetYear);
        params.put("GRAND_TOTAL_ORDERS", rows.stream().mapToInt(MonthlySalesReportDto::getTotalOrders).sum());
        params.put("GRAND_TOTAL_ITEMS", rows.stream().mapToInt(MonthlySalesReportDto::getTotalItemsSold).sum());
        params.put("GRAND_TOTAL_REVENUE", rows.stream()
                .map(MonthlySalesReportDto::getTotalRevenue)
                .reduce(BigDecimal.ZERO, BigDecimal::add));

        return exportPdf("jasper_reports/monthly_sales_report.jrxml", params, rows);
    }

    @Override
    public List<ProductSalesReportDto> getProductSalesReport(LocalDate startDate, LocalDate endDate) {
        return reportRepository.callProductSalesReport(startDate, endDate);
    }

    @Override
    public byte[] exportProductSalesPdf(LocalDate startDate, LocalDate endDate) {
        List<ProductSalesReportDto> rows = getProductSalesReport(startDate, endDate);
        Map<String, Object> params = baseParams("Product Sales Report", formatDateRange(startDate, endDate));
        params.put("GRAND_TOTAL_QTY", rows.stream().mapToInt(ProductSalesReportDto::getTotalQuantitySold).sum());
        params.put("GRAND_TOTAL_REVENUE", rows.stream()
                .map(ProductSalesReportDto::getTotalRevenue)
                .reduce(BigDecimal.ZERO, BigDecimal::add));

        return exportPdf("jasper_reports/product_sales_report.jrxml", params, rows);
    }

    @Override
    public List<OrderSummaryReportDto> getOrderSummaryReport(LocalDate startDate, LocalDate endDate) {
        return reportRepository.callOrderSummaryReport(startDate, endDate);
    }

    @Override
    public byte[] exportOrderSummaryPdf(LocalDate startDate, LocalDate endDate) {
        List<OrderSummaryReportDto> rows = getOrderSummaryReport(startDate, endDate);
        Map<String, Object> params = baseParams("Order Summary Report", formatDateRange(startDate, endDate));
        params.put("GRAND_TOTAL_ORDERS", rows.size());
        params.put("GRAND_TOTAL_ITEMS", rows.stream().mapToInt(OrderSummaryReportDto::getTotalItems).sum());
        params.put("GRAND_TOTAL_REVENUE", rows.stream()
                .map(OrderSummaryReportDto::getTotalAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add));

        return exportPdf("jasper_reports/order_summary_report.jrxml", params, rows);
    }

    private Map<String, Object> baseParams(String title, String dateRange) {
        Map<String, Object> params = new HashMap<>();
        params.put("REPORT_TITLE", title);
        params.put("DATE_RANGE", dateRange);
        params.put("GENERATED_AT", LocalDateTime.now().format(GENERATED_FMT));
        return params;
    }

    private String formatDateRange(LocalDate startDate, LocalDate endDate) {
        LocalDate start = startDate != null ? startDate : LocalDate.now().minusDays(30);
        LocalDate end = endDate != null ? endDate : LocalDate.now();
        return "From: " + start + "  To: " + end;
    }

    private byte[] exportPdf(String classpathLocation, Map<String, Object> params, List<?> data) {
        try {
            JasperReport jasperReport = compiledReportCache.computeIfAbsent(classpathLocation, path -> {
                try (InputStream is = new ClassPathResource(path).getInputStream()) {
                    return JasperCompileManager.compileReport(is);
                } catch (Exception ex) {
                    throw new RuntimeException("Failed to compile JRXML template: " + path, ex);
                }
            });

            JRBeanCollectionDataSource dataSource = new JRBeanCollectionDataSource(data);
            JasperPrint jasperPrint = JasperFillManager.fillReport(jasperReport, params, dataSource);
            return JasperExportManager.exportReportToPdf(jasperPrint);
        } catch (JRException ex) {
            throw new RuntimeException("Failed to generate PDF report: " + ex.getMessage(), ex);
        }
    }
}
