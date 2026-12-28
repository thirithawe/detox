package com.aquabloom.detox.controller;

import com.aquabloom.detox.dto.ApiResponse;
import com.aquabloom.detox.dto.CartDto;
import com.aquabloom.detox.dto.CartItemRequest;
import com.aquabloom.detox.dto.UpdateCartItemRequest;
import com.aquabloom.detox.service.CartService;
import com.aquabloom.detox.util.SecurityUtils;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/cart")
public class CartController {

    private final CartService cartService;

    public CartController(CartService cartService) {
        this.cartService = cartService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<CartDto>> getMyCart() {
        return ResponseEntity.ok(ApiResponse.ok(cartService.getCart(SecurityUtils.getCurrentUserId())));
    }

    @PostMapping("/items")
    public ResponseEntity<ApiResponse<CartDto>> addItem(@Valid @RequestBody CartItemRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Item added to cart.",
                cartService.addItem(SecurityUtils.getCurrentUserId(), request)));
    }

    @PutMapping("/items/{itemId}")
    public ResponseEntity<ApiResponse<CartDto>> updateItemQuantity(
            @PathVariable Integer itemId,
            @Valid @RequestBody UpdateCartItemRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Cart updated.",
                cartService.updateItemQuantity(SecurityUtils.getCurrentUserId(), itemId, request.getQuantity())));
    }

    @DeleteMapping("/items/{itemId}")
    public ResponseEntity<ApiResponse<CartDto>> removeItem(@PathVariable Integer itemId) {
        return ResponseEntity.ok(ApiResponse.ok("Item removed from cart.",
                cartService.removeItem(SecurityUtils.getCurrentUserId(), itemId)));
    }

    @DeleteMapping
    public ResponseEntity<ApiResponse<Void>> clearCart() {
        cartService.clearCart(SecurityUtils.getCurrentUserId());
        return ResponseEntity.ok(ApiResponse.ok("Cart cleared.", null));
    }
}
