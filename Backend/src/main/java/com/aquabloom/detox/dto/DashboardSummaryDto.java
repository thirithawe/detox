package com.aquabloom.detox.dto;

import java.math.BigDecimal;

public class DashboardSummaryDto {
    private long totalCustomers;
    private long totalActiveProducts;
    private long lowStockProducts;
    private long totalActiveOrders;
    private long pendingOrders;
    private BigDecimal totalRevenue;

    public long getTotalCustomers() { return totalCustomers; }
    public void setTotalCustomers(long totalCustomers) { this.totalCustomers = totalCustomers; }

    public long getTotalActiveProducts() { return totalActiveProducts; }
    public void setTotalActiveProducts(long totalActiveProducts) { this.totalActiveProducts = totalActiveProducts; }

    public long getLowStockProducts() { return lowStockProducts; }
    public void setLowStockProducts(long lowStockProducts) { this.lowStockProducts = lowStockProducts; }

    public long getTotalActiveOrders() { return totalActiveOrders; }
    public void setTotalActiveOrders(long totalActiveOrders) { this.totalActiveOrders = totalActiveOrders; }

    public long getPendingOrders() { return pendingOrders; }
    public void setPendingOrders(long pendingOrders) { this.pendingOrders = pendingOrders; }

    public BigDecimal getTotalRevenue() { return totalRevenue; }
    public void setTotalRevenue(BigDecimal totalRevenue) { this.totalRevenue = totalRevenue; }
}
