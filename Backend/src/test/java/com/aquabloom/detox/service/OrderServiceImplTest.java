package com.aquabloom.detox.service;

import com.aquabloom.detox.dto.CheckoutRequest;
import com.aquabloom.detox.dto.OrderDto;
import com.aquabloom.detox.dto.UpdateOrderStatusRequest;
import com.aquabloom.detox.entity.*;
import com.aquabloom.detox.exception.InsufficientStockException;
import com.aquabloom.detox.repository.*;
import com.aquabloom.detox.service.impl.OrderServiceImpl;
import com.aquabloom.detox.util.OrderNumberGenerator;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class OrderServiceImplTest {

    @Mock private OrderRepository orderRepository;
    @Mock private OrderStatusHistoryRepository historyRepository;
    @Mock private CartRepository cartRepository;
    @Mock private CartItemRepository cartItemRepository;
    @Mock private ProductRepository productRepository;
    @Mock private UserRepository userRepository;
    @Mock private NotificationService notificationService;

    private OrderServiceImpl orderService;

    private User customer;
    private User admin;
    private Product product;
    private Cart cart;

    @BeforeEach
    void setUp() {
        orderService = new OrderServiceImpl(
                orderRepository,
                historyRepository,
                cartRepository,
                cartItemRepository,
                productRepository,
                userRepository,
                notificationService,
                new OrderNumberGenerator()
        );

        customer = new User();
        customer.setId(2);
        customer.setName("Aung Min");
        customer.setEmail("aung@aquabloom.com");
        customer.setRole(Role.CUSTOMER);
        customer.setIsActive(true);

        admin = new User();
        admin.setId(1);
        admin.setName("AquaBloom Admin");
        admin.setEmail("admin@aquabloom.com");
        admin.setRole(Role.ADMIN);
        admin.setIsActive(true);

        Category category = new Category();
        category.setId(1);
        category.setName("Citrus Infusions");

        product = new Product();
        product.setId(1);
        product.setCategory(category);
        product.setName("Lemon Mint Classic Detox");
        product.setPrice(new BigDecimal("5.99"));
        product.setStock(10);
        product.setIsActive(true);

        cart = new Cart();
        cart.setId(1);
        cart.setUser(customer);

        CartItem item = new CartItem();
        item.setId(1);
        item.setCart(cart);
        item.setProduct(product);
        item.setQuantity(2);
        cart.getItems().add(item);
    }

    @Test
    void checkout_shouldDeductStockCreateCodOrderClearCartAndNotify() {
        CheckoutRequest request = new CheckoutRequest();
        request.setReceiverName("Aung Min");
        request.setReceiverPhone("09-444-555-666");
        request.setShippingAddress("Yangon");

        when(cartRepository.findByUserIdWithItems(2)).thenReturn(Optional.of(cart));
        when(productRepository.findByIdForUpdate(1)).thenReturn(Optional.of(product));
        when(orderRepository.save(any(Order.class))).thenAnswer(inv -> {
            Order saved = inv.getArgument(0);
            saved.setId(100);
            return saved;
        });
        when(userRepository.findByRoleAndIsActiveTrue(Role.ADMIN)).thenReturn(List.of(admin));

        OrderDto result = orderService.checkout(2, request);

        assertEquals(new BigDecimal("11.98"), result.getTotalAmount());
        assertEquals(OrderStatus.PENDING, result.getStatus());
        assertEquals(PaymentMethod.COD, result.getPaymentMethod());
        assertEquals(PaymentStatus.PENDING, result.getPaymentStatus());
        assertEquals(8, product.getStock());

        verify(cartItemRepository).deleteByCartId(1);
        verify(notificationService).createNotification(eq(customer), anyString(), anyString(), eq("ORDER_PLACED"));
        verify(notificationService).createNotification(eq(admin), anyString(), anyString(), eq("NEW_ORDER"));
    }

    @Test
    void checkout_shouldThrowWhenInsufficientStock() {
        product.setStock(1);
        CheckoutRequest request = new CheckoutRequest();
        request.setReceiverName("Aung Min");
        request.setReceiverPhone("09-444-555-666");
        request.setShippingAddress("Yangon");

        when(cartRepository.findByUserIdWithItems(2)).thenReturn(Optional.of(cart));
        when(productRepository.findByIdForUpdate(1)).thenReturn(Optional.of(product));

        assertThrows(InsufficientStockException.class, () -> orderService.checkout(2, request));
        verify(orderRepository, never()).save(any());
        verify(cartItemRepository, never()).deleteByCartId(any());
    }

    @Test
    void updateOrderStatus_cancelledShouldRestoreStock() {
        Order order = new Order();
        order.setId(50);
        order.setOrderNumber("ORD-20261217-0050");
        order.setUser(customer);
        order.setStatus(OrderStatus.PENDING);
        order.setTotalAmount(new BigDecimal("11.98"));

        OrderItem orderItem = new OrderItem();
        orderItem.setId(1);
        orderItem.setOrder(order);
        orderItem.setProduct(product);
        orderItem.setProductName(product.getName());
        orderItem.setQuantity(3);
        orderItem.setUnitPrice(product.getPrice());
        orderItem.setSubtotal(new BigDecimal("17.97"));
        order.getItems().add(orderItem);

        Payment payment = new Payment();
        payment.setOrder(order);
        payment.setPaymentStatus(PaymentStatus.PENDING);
        order.setPayment(payment);

        UpdateOrderStatusRequest req = new UpdateOrderStatusRequest();
        req.setStatus(OrderStatus.CANCELLED);
        req.setRemarks("Customer cancelled");

        when(orderRepository.findByIdWithFullDetails(50)).thenReturn(Optional.of(order));
        when(userRepository.findById(1)).thenReturn(Optional.of(admin));
        when(productRepository.findByIdForUpdate(1)).thenReturn(Optional.of(product));
        when(orderRepository.save(any(Order.class))).thenAnswer(inv -> inv.getArgument(0));
        when(historyRepository.findByOrderIdWithUpdater(50)).thenReturn(List.of());

        OrderDto dto = orderService.updateOrderStatus(1, 50, req);

        assertEquals(OrderStatus.CANCELLED, dto.getStatus());
        assertEquals(PaymentStatus.FAILED, dto.getPaymentStatus());
        assertEquals(13, product.getStock());
    }
}
