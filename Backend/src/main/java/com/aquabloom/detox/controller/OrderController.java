package com.aquabloom.detox.controller;

import com.aquabloom.detox.dto.ApiResponse;
import com.aquabloom.detox.dto.CheckoutRequest;
import com.aquabloom.detox.dto.OrderDto;
import com.aquabloom.detox.dto.UpdateOrderStatusRequest;
import com.aquabloom.detox.entity.Role;
import com.aquabloom.detox.security.CustomUserDetails;
import com.aquabloom.detox.service.OrderService;
import com.aquabloom.detox.util.SecurityUtils;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @PostMapping("/api/orders/checkout")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<ApiResponse<OrderDto>> checkout(@Valid @RequestBody CheckoutRequest request) {
        OrderDto order = orderService.checkout(SecurityUtils.getCurrentUserId(), request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Order placed successfully.", order));
    }

    @GetMapping("/api/orders/my")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<ApiResponse<List<OrderDto>>> getMyOrders() {
        return ResponseEntity.ok(ApiResponse.ok(orderService.getCustomerOrders(SecurityUtils.getCurrentUserId())));
    }

    @GetMapping("/api/orders/{id}")
    public ResponseEntity<ApiResponse<OrderDto>> getOrderDetail(@PathVariable Integer id) {
        CustomUserDetails user = SecurityUtils.getCurrentUser();
        boolean isAdmin = user.getRole() == Role.ADMIN;
        return ResponseEntity.ok(ApiResponse.ok(orderService.getOrderDetail(user.getId(), isAdmin, id)));
    }

    @GetMapping("/api/admin/orders")
    public ResponseEntity<ApiResponse<List<OrderDto>>> getAllOrders() {
        return ResponseEntity.ok(ApiResponse.ok(orderService.getAllOrders()));
    }

    @PatchMapping("/api/admin/orders/{id}/status")
    public ResponseEntity<ApiResponse<OrderDto>> updateOrderStatus(
            @PathVariable Integer id,
            @Valid @RequestBody UpdateOrderStatusRequest request) {
        OrderDto updated = orderService.updateOrderStatus(SecurityUtils.getCurrentUserId(), id, request);
        return ResponseEntity.ok(ApiResponse.ok("Order status updated.", updated));
    }
}
