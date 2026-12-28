package com.aquabloom.detox.dto.report;

import java.math.BigDecimal;

public class MonthlySalesReportDto {
    private Integer salesYear;
    private Integer salesMonth;
    private String monthLabel;
    private String monthName;
    private Integer totalOrders;
    private Integer totalItemsSold;
    private BigDecimal totalRevenue;

    public Integer getSalesYear() { return salesYear; }
    public void setSalesYear(Integer salesYear) { this.salesYear = salesYear; }

    public Integer getSalesMonth() { return salesMonth; }
    public void setSalesMonth(Integer salesMonth) { this.salesMonth = salesMonth; }

    public String getMonthLabel() { return monthLabel; }
    public void setMonthLabel(String monthLabel) { this.monthLabel = monthLabel; }

    public String getMonthName() { return monthName; }
    public void setMonthName(String monthName) { this.monthName = monthName; }

    public Integer getTotalOrders() { return totalOrders; }
    public void setTotalOrders(Integer totalOrders) { this.totalOrders = totalOrders; }

    public Integer getTotalItemsSold() { return totalItemsSold; }
    public void setTotalItemsSold(Integer totalItemsSold) { this.totalItemsSold = totalItemsSold; }

    public BigDecimal getTotalRevenue() { return totalRevenue; }
    public void setTotalRevenue(BigDecimal totalRevenue) { this.totalRevenue = totalRevenue; }
}
