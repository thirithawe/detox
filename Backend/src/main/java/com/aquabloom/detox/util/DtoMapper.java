package com.aquabloom.detox.util;

import com.aquabloom.detox.dto.*;
import com.aquabloom.detox.entity.*;

import java.math.BigDecimal;
import java.util.List;

public final class DtoMapper {

    private DtoMapper() {}

    public static UserDto toUserDto(User user) {
        UserDto dto = new UserDto();
        dto.setId(user.getId());
        dto.setName(user.getName());
        dto.setEmail(user.getEmail());
        dto.setPhone(user.getPhone());
        dto.setRole(user.getRole());
        dto.setProfileImage(user.getProfileImage());
        dto.setIsActive(user.getIsActive());
        dto.setCreatedAt(user.getCreatedAt());
        return dto;
    }

    public static CategoryDto toCategoryDto(Category category) {
        CategoryDto dto = new CategoryDto();
        dto.setId(category.getId());
        dto.setName(category.getName());
        dto.setDescription(category.getDescription());
        dto.setIsActive(category.getIsActive());
        dto.setCreatedAt(category.getCreatedAt());
        return dto;
    }

    public static ProductDto toProductDto(Product product) {
        ProductDto dto = new ProductDto();
        dto.setId(product.getId());
        dto.setCategoryId(product.getCategory().getId());
        dto.setCategoryName(product.getCategory().getName());
        dto.setName(product.getName());
        dto.setDescription(product.getDescription());
        dto.setPrice(product.getPrice());
        dto.setStock(product.getStock());
        dto.setImageUrl(product.getImageUrl());
        dto.setIsActive(product.getIsActive());
        dto.setCreatedAt(product.getCreatedAt());
        dto.setUpdatedAt(product.getUpdatedAt());
        return dto;
    }

    public static CartItemDto toCartItemDto(CartItem item) {
        Product product = item.getProduct();
        BigDecimal subtotal = product.getPrice().multiply(BigDecimal.valueOf(item.getQuantity()));

        CartItemDto dto = new CartItemDto();
        dto.setId(item.getId());
        dto.setProductId(product.getId());
        dto.setProductName(product.getName());
        dto.setCategoryName(product.getCategory().getName());
        dto.setImageUrl(product.getImageUrl());
        dto.setUnitPrice(product.getPrice());
        dto.setQuantity(item.getQuantity());
        dto.setAvailableStock(product.getStock());
        dto.setSubtotal(subtotal);
        return dto;
    }

    public static CartDto toCartDto(Cart cart) {
        CartDto dto = new CartDto();
        dto.setCartId(cart.getId());
        List<CartItemDto> itemDtos = cart.getItems().stream()
                .map(DtoMapper::toCartItemDto)
                .toList();
        dto.setItems(itemDtos);
        dto.setTotalQuantity(itemDtos.stream().mapToInt(CartItemDto::getQuantity).sum());
        dto.setTotalAmount(itemDtos.stream()
                .map(CartItemDto::getSubtotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add));
        return dto;
    }

    public static OrderDto toOrderSummaryDto(Order order) {
        OrderDto dto = new OrderDto();
        dto.setId(order.getId());
        dto.setOrderNumber(order.getOrderNumber());
        dto.setUserId(order.getUser().getId());
        dto.setCustomerName(order.getUser().getName());
        dto.setCustomerEmail(order.getUser().getEmail());
        dto.setTotalAmount(order.getTotalAmount());
        dto.setStatus(order.getStatus());
        dto.setPaymentMethod(order.getPaymentMethod());
        if (order.getPayment() != null) {
            dto.setPaymentStatus(order.getPayment().getPaymentStatus());
            dto.setPaymentDate(order.getPayment().getPaymentDate());
        }
        dto.setReceiverName(order.getReceiverName());
        dto.setReceiverPhone(order.getReceiverPhone());
        dto.setShippingAddress(order.getShippingAddress());
        dto.setOrderDate(order.getOrderDate());
        return dto;
    }

    public static OrderDto toOrderDetailDto(Order order, List<OrderStatusHistory> historyList) {
        OrderDto dto = toOrderSummaryDto(order);
        dto.setItems(order.getItems().stream().map(DtoMapper::toOrderItemDto).toList());
        dto.setStatusHistory(historyList.stream().map(DtoMapper::toOrderStatusHistoryDto).toList());
        return dto;
    }

    public static OrderItemDto toOrderItemDto(OrderItem item) {
        OrderItemDto dto = new OrderItemDto();
        dto.setId(item.getId());
        dto.setProductId(item.getProduct().getId());
        dto.setProductName(item.getProductName());
        dto.setQuantity(item.getQuantity());
        dto.setUnitPrice(item.getUnitPrice());
        dto.setSubtotal(item.getSubtotal());
        return dto;
    }

    public static OrderStatusHistoryDto toOrderStatusHistoryDto(OrderStatusHistory history) {
        OrderStatusHistoryDto dto = new OrderStatusHistoryDto();
        dto.setId(history.getId());
        dto.setOldStatus(history.getOldStatus());
        dto.setNewStatus(history.getNewStatus());
        dto.setUpdatedByName(history.getUpdatedBy().getName());
        dto.setRemarks(history.getRemarks());
        dto.setCreatedAt(history.getCreatedAt());
        return dto;
    }

    public static NotificationDto toNotificationDto(Notification notification) {
        NotificationDto dto = new NotificationDto();
        dto.setId(notification.getId());
        dto.setUserId(notification.getUser().getId());
        dto.setTitle(notification.getTitle());
        dto.setMessage(notification.getMessage());
        dto.setType(notification.getType());
        dto.setIsRead(notification.getIsRead());
        dto.setCreatedAt(notification.getCreatedAt());
        return dto;
    }

    public static ThemeDto toThemeDto(Theme theme) {
        ThemeDto dto = new ThemeDto();
        dto.setId(theme.getId());
        dto.setCode(theme.getCode());
        dto.setName(theme.getName());
        dto.setPrimaryColor(theme.getPrimaryColor());
        dto.setSecondaryColor(theme.getSecondaryColor());
        dto.setAccentColor(theme.getAccentColor());
        dto.setBgLight(theme.getBgLight());
        dto.setTextLight(theme.getTextLight());
        return dto;
    }

    public static UserSettingDto toUserSettingDto(UserSetting setting) {
        UserSettingDto dto = new UserSettingDto();
        dto.setId(setting.getId());
        dto.setUserId(setting.getUser().getId());
        dto.setThemeId(setting.getTheme().getId());
        dto.setTheme(toThemeDto(setting.getTheme()));
        dto.setColorMode(setting.getColorMode());
        dto.setLanguage(setting.getLanguage());
        dto.setNotificationsEnabled(setting.getNotificationsEnabled());
        return dto;
    }
}
