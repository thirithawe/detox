package com.aquabloom.detox.service.impl;

import com.aquabloom.detox.dto.CartDto;
import com.aquabloom.detox.dto.CartItemRequest;
import com.aquabloom.detox.entity.Cart;
import com.aquabloom.detox.entity.CartItem;
import com.aquabloom.detox.entity.Product;
import com.aquabloom.detox.entity.User;
import com.aquabloom.detox.exception.BadRequestException;
import com.aquabloom.detox.exception.InsufficientStockException;
import com.aquabloom.detox.exception.ResourceNotFoundException;
import com.aquabloom.detox.repository.CartItemRepository;
import com.aquabloom.detox.repository.CartRepository;
import com.aquabloom.detox.repository.ProductRepository;
import com.aquabloom.detox.repository.UserRepository;
import com.aquabloom.detox.service.CartService;
import com.aquabloom.detox.util.DtoMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CartServiceImpl implements CartService {

    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;

    public CartServiceImpl(
            CartRepository cartRepository,
            CartItemRepository cartItemRepository,
            ProductRepository productRepository,
            UserRepository userRepository) {
        this.cartRepository = cartRepository;
        this.cartItemRepository = cartItemRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
    }

    @Override
    @Transactional
    public CartDto getCart(Integer userId) {
        Cart cart = getOrCreateCart(userId);
        return DtoMapper.toCartDto(loadCartWithItems(userId, cart.getId()));
    }

    @Override
    @Transactional
    public CartDto addItem(Integer userId, CartItemRequest request) {
        Cart cart = getOrCreateCart(userId);
        Product product = productRepository.findByIdWithCategory(request.getProductId())
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + request.getProductId()));

        if (!Boolean.TRUE.equals(product.getIsActive())) {
            throw new BadRequestException("This product is currently unavailable.");
        }

        CartItem item = cartItemRepository.findByCartIdAndProductId(cart.getId(), product.getId())
                .orElse(null);

        int newQuantity = (item != null ? item.getQuantity() : 0) + request.getQuantity();
        validateStock(product, newQuantity);

        if (item == null) {
            item = new CartItem();
            item.setCart(cart);
            item.setProduct(product);
        }
        item.setQuantity(newQuantity);
        cartItemRepository.save(item);

        return DtoMapper.toCartDto(loadCartWithItems(userId, cart.getId()));
    }

    @Override
    @Transactional
    public CartDto updateItemQuantity(Integer userId, Integer cartItemId, Integer quantity) {
        Cart cart = getOrCreateCart(userId);
        CartItem item = cartItemRepository.findById(cartItemId)
                .filter(ci -> ci.getCart().getId().equals(cart.getId()))
                .orElseThrow(() -> new ResourceNotFoundException("Cart item not found."));

        validateStock(item.getProduct(), quantity);
        item.setQuantity(quantity);
        cartItemRepository.save(item);

        return DtoMapper.toCartDto(loadCartWithItems(userId, cart.getId()));
    }

    @Override
    @Transactional
    public CartDto removeItem(Integer userId, Integer cartItemId) {
        Cart cart = getOrCreateCart(userId);
        CartItem item = cartItemRepository.findById(cartItemId)
                .filter(ci -> ci.getCart().getId().equals(cart.getId()))
                .orElseThrow(() -> new ResourceNotFoundException("Cart item not found."));

        cartItemRepository.delete(item);
        return DtoMapper.toCartDto(loadCartWithItems(userId, cart.getId()));
    }

    @Override
    @Transactional
    public void clearCart(Integer userId) {
        cartRepository.findByUserId(userId)
                .ifPresent(cart -> cartItemRepository.deleteByCartId(cart.getId()));
    }

    private Cart getOrCreateCart(Integer userId) {
        return cartRepository.findByUserId(userId).orElseGet(() -> {
            User user = userRepository.findById(userId)
                    .orElseThrow(() -> new ResourceNotFoundException("User not found."));
            Cart newCart = new Cart();
            newCart.setUser(user);
            return cartRepository.save(newCart);
        });
    }

    private Cart loadCartWithItems(Integer userId, Integer cartId) {
        return cartRepository.findByUserIdWithItems(userId)
                .orElseGet(() -> cartRepository.findById(cartId).orElseThrow());
    }

    private void validateStock(Product product, int requestedQty) {
        if (product.getStock() < requestedQty) {
            throw new InsufficientStockException(
                    "Insufficient stock for " + product.getName() + ". Available: " + product.getStock());
        }
    }
}
