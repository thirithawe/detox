package com.aquabloom.detox.controller;

import com.aquabloom.detox.dto.ApiResponse;
import com.aquabloom.detox.dto.report.*;
import com.aquabloom.detox.service.ReportService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/admin/reports")
public class ReportController {

    private final ReportService reportService;

    public ReportController(ReportService reportService) {
        this.reportService = reportService;
    }

    @GetMapping("/daily")
    public ResponseEntity<ApiResponse<List<DailySalesReportDto>>> getDailySales(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        return ResponseEntity.ok(ApiResponse.ok(reportService.getDailySalesReport(startDate, endDate)));
    }

    @GetMapping("/daily/pdf")
    public ResponseEntity<byte[]> exportDailySalesPdf(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            @RequestParam(defaultValue = "false") boolean inline) {
        byte[] pdf = reportService.exportDailySalesPdf(startDate, endDate);
        return buildPdfResponse(pdf, "aquabloom-daily-sales-report.pdf", inline);
    }

    @GetMapping("/monthly")
    public ResponseEntity<ApiResponse<List<MonthlySalesReportDto>>> getMonthlySales(
            @RequestParam(required = false) Integer year) {
        return ResponseEntity.ok(ApiResponse.ok(reportService.getMonthlySalesReport(year)));
    }

    @GetMapping("/monthly/pdf")
    public ResponseEntity<byte[]> exportMonthlySalesPdf(
            @RequestParam(required = false) Integer year,
            @RequestParam(defaultValue = "false") boolean inline) {
        byte[] pdf = reportService.exportMonthlySalesPdf(year);
        return buildPdfResponse(pdf, "aquabloom-monthly-sales-report.pdf", inline);
    }

    @GetMapping("/products")
    public ResponseEntity<ApiResponse<List<ProductSalesReportDto>>> getProductSales(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        return ResponseEntity.ok(ApiResponse.ok(reportService.getProductSalesReport(startDate, endDate)));
    }

    @GetMapping("/products/pdf")
    public ResponseEntity<byte[]> exportProductSalesPdf(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            @RequestParam(defaultValue = "false") boolean inline) {
        byte[] pdf = reportService.exportProductSalesPdf(startDate, endDate);
        return buildPdfResponse(pdf, "aquabloom-product-sales-report.pdf", inline);
    }

    @GetMapping("/orders")
    public ResponseEntity<ApiResponse<List<OrderSummaryReportDto>>> getOrderSummary(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        return ResponseEntity.ok(ApiResponse.ok(reportService.getOrderSummaryReport(startDate, endDate)));
    }

    @GetMapping("/orders/pdf")
    public ResponseEntity<byte[]> exportOrderSummaryPdf(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            @RequestParam(defaultValue = "false") boolean inline) {
        byte[] pdf = reportService.exportOrderSummaryPdf(startDate, endDate);
        return buildPdfResponse(pdf, "aquabloom-order-summary-report.pdf", inline);
    }

    private ResponseEntity<byte[]> buildPdfResponse(byte[] pdfBytes, String filename, boolean inline) {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_PDF);
        headers.setContentDisposition(
                (inline ? ContentDisposition.inline() : ContentDisposition.attachment())
                        .filename(filename)
                        .build()
        );
        return ResponseEntity.ok().headers(headers).body(pdfBytes);
    }
}
