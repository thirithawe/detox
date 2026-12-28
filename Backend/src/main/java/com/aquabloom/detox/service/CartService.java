package com.aquabloom.detox.service;

import com.aquabloom.detox.dto.CartDto;
import com.aquabloom.detox.dto.CartItemRequest;

public interface CartService {
    CartDto getCart(Integer userId);
    CartDto addItem(Integer userId, CartItemRequest request);
    CartDto updateItemQuantity(Integer userId, Integer cartItemId, Integer quantity);
    CartDto removeItem(Integer userId, Integer cartItemId);
    void clearCart(Integer userId);
}
