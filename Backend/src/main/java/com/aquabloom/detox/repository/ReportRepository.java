package com.aquabloom.detox.repository;

import com.aquabloom.detox.dto.report.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

import java.sql.*;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;

@Repository
public class ReportRepository {

    private static final DateTimeFormatter TS_FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm");

    private final JdbcTemplate jdbcTemplate;

    public ReportRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public List<DailySalesReportDto> callDailySalesReport(LocalDate startDate, LocalDate endDate) {
        Date sqlStart = startDate != null ? Date.valueOf(startDate) : null;
        Date sqlEnd = endDate != null ? Date.valueOf(endDate) : null;

        return executeStoredProcedure(
                "{call sp_daily_sales_report(?, ?)}",
                cs -> {
                    setNullableDate(cs, 1, sqlStart);
                    setNullableDate(cs, 2, sqlEnd);
                },
                (rs, rowNum) -> {
                    DailySalesReportDto dto = new DailySalesReportDto();
                    Date saleDate = rs.getDate("sale_date");
                    dto.setSaleDate(saleDate != null ? saleDate.toString() : "");
                    dto.setTotalOrders(rs.getInt("total_orders"));
                    dto.setTotalItemsSold(rs.getInt("total_items_sold"));
                    dto.setTotalRevenue(rs.getBigDecimal("total_revenue"));
                    dto.setAvgOrderValue(rs.getBigDecimal("avg_order_value"));
                    return dto;
                }
        );
    }

    public List<MonthlySalesReportDto> callMonthlySalesReport(Integer year) {
        return executeStoredProcedure(
                "{call sp_monthly_sales_report(?)}",
                cs -> {
                    if (year != null) {
                        cs.setInt(1, year);
                    } else {
                        cs.setNull(1, Types.INTEGER);
                    }
                },
                (rs, rowNum) -> {
                    MonthlySalesReportDto dto = new MonthlySalesReportDto();
                    dto.setSalesYear(rs.getInt("sales_year"));
                    dto.setSalesMonth(rs.getInt("sales_month"));
                    dto.setMonthLabel(rs.getString("month_label"));
                    dto.setMonthName(rs.getString("month_name"));
                    dto.setTotalOrders(rs.getInt("total_orders"));
                    dto.setTotalItemsSold(rs.getInt("total_items_sold"));
                    dto.setTotalRevenue(rs.getBigDecimal("total_revenue"));
                    return dto;
                }
        );
    }

    public List<ProductSalesReportDto> callProductSalesReport(LocalDate startDate, LocalDate endDate) {
        Date sqlStart = startDate != null ? Date.valueOf(startDate) : null;
        Date sqlEnd = endDate != null ? Date.valueOf(endDate) : null;

        return executeStoredProcedure(
                "{call sp_product_sales_report(?, ?)}",
                cs -> {
                    setNullableDate(cs, 1, sqlStart);
                    setNullableDate(cs, 2, sqlEnd);
                },
                (rs, rowNum) -> {
                    ProductSalesReportDto dto = new ProductSalesReportDto();
                    dto.setProductId(rs.getInt("product_id"));
                    dto.setProductName(rs.getString("product_name"));
                    dto.setCategoryName(rs.getString("category_name"));
                    dto.setTotalQuantitySold(rs.getInt("total_quantity_sold"));
                    dto.setUnitPrice(rs.getBigDecimal("unit_price"));
                    dto.setTotalRevenue(rs.getBigDecimal("total_revenue"));
                    dto.setOrderCount(rs.getInt("order_count"));
                    return dto;
                }
        );
    }

    public List<OrderSummaryReportDto> callOrderSummaryReport(LocalDate startDate, LocalDate endDate) {
        Date sqlStart = startDate != null ? Date.valueOf(startDate) : null;
        Date sqlEnd = endDate != null ? Date.valueOf(endDate) : null;

        return executeStoredProcedure(
                "{call sp_order_summary_report(?, ?)}",
                cs -> {
                    setNullableDate(cs, 1, sqlStart);
                    setNullableDate(cs, 2, sqlEnd);
                },
                (rs, rowNum) -> {
                    OrderSummaryReportDto dto = new OrderSummaryReportDto();
                    dto.setOrderId(rs.getInt("order_id"));
                    dto.setOrderNumber(rs.getString("order_number"));
                    Timestamp ts = rs.getTimestamp("order_date");
                    dto.setOrderDate(ts != null ? ts.toLocalDateTime().format(TS_FORMATTER) : "");
                    dto.setCustomerName(rs.getString("customer_name"));
                    dto.setReceiverName(rs.getString("receiver_name"));
                    dto.setReceiverPhone(rs.getString("receiver_phone"));
                    dto.setStatus(rs.getString("status"));
                    dto.setPaymentMethod(rs.getString("payment_method"));
                    dto.setPaymentStatus(rs.getString("payment_status"));
                    dto.setTotalItems(rs.getInt("total_items"));
                    dto.setTotalAmount(rs.getBigDecimal("total_amount"));
                    return dto;
                }
        );
    }

    private void setNullableDate(CallableStatement cs, int index, Date date) throws SQLException {
        if (date != null) {
            cs.setDate(index, date);
        } else {
            cs.setNull(index, Types.DATE);
        }
    }

    @FunctionalInterface
    private interface StatementBinder {
        void bind(CallableStatement cs) throws SQLException;
    }

    private <T> List<T> executeStoredProcedure(String callSql, StatementBinder binder, RowMapper<T> mapper) {
        return jdbcTemplate.execute((Connection con) -> {
            try (CallableStatement cs = con.prepareCall(callSql)) {
                binder.bind(cs);
                try (ResultSet rs = cs.executeQuery()) {
                    List<T> results = new ArrayList<>();
                    int rowNum = 0;
                    while (rs.next()) {
                        results.add(mapper.mapRow(rs, rowNum++));
                    }
                    return results;
                }
            }
        });
    }
}
