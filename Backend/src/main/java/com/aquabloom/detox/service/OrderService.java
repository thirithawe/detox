package com.aquabloom.detox.service;

import com.aquabloom.detox.dto.CheckoutRequest;
import com.aquabloom.detox.dto.DashboardSummaryDto;
import com.aquabloom.detox.dto.OrderDto;
import com.aquabloom.detox.dto.UpdateOrderStatusRequest;

import java.util.List;

public interface OrderService {
    OrderDto checkout(Integer userId, CheckoutRequest request);
    List<OrderDto> getCustomerOrders(Integer userId);
    OrderDto getOrderDetail(Integer userId, boolean isAdmin, Integer orderId);
    List<OrderDto> getAllOrders();
    OrderDto updateOrderStatus(Integer adminUserId, Integer orderId, UpdateOrderStatusRequest request);
    DashboardSummaryDto getDashboardSummary();
}
