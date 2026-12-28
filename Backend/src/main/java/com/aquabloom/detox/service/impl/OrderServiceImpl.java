package com.aquabloom.detox.service.impl;

import com.aquabloom.detox.dto.CheckoutRequest;
import com.aquabloom.detox.dto.DashboardSummaryDto;
import com.aquabloom.detox.dto.OrderDto;
import com.aquabloom.detox.dto.UpdateOrderStatusRequest;
import com.aquabloom.detox.entity.*;
import com.aquabloom.detox.exception.BadRequestException;
import com.aquabloom.detox.exception.InsufficientStockException;
import com.aquabloom.detox.exception.ResourceNotFoundException;
import com.aquabloom.detox.exception.UnauthorizedException;
import com.aquabloom.detox.repository.*;
import com.aquabloom.detox.service.NotificationService;
import com.aquabloom.detox.service.OrderService;
import com.aquabloom.detox.util.DtoMapper;
import com.aquabloom.detox.util.OrderNumberGenerator;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class OrderServiceImpl implements OrderService {

    private static final int LOW_STOCK_THRESHOLD = 10;

    private final OrderRepository orderRepository;
    private final OrderStatusHistoryRepository historyRepository;
    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;
    private final OrderNumberGenerator orderNumberGenerator;

    public OrderServiceImpl(
            OrderRepository orderRepository,
            OrderStatusHistoryRepository historyRepository,
            CartRepository cartRepository,
            CartItemRepository cartItemRepository,
            ProductRepository productRepository,
            UserRepository userRepository,
            NotificationService notificationService,
            OrderNumberGenerator orderNumberGenerator) {
        this.orderRepository = orderRepository;
        this.historyRepository = historyRepository;
        this.cartRepository = cartRepository;
        this.cartItemRepository = cartItemRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
        this.notificationService = notificationService;
        this.orderNumberGenerator = orderNumberGenerator;
    }

    @Override
    @Transactional
    public OrderDto checkout(Integer userId, CheckoutRequest request) {
        Cart cart = cartRepository.findByUserIdWithItems(userId)
                .orElseThrow(() -> new BadRequestException("Your cart is empty."));

        if (cart.getItems().isEmpty()) {
            throw new BadRequestException("Your cart is empty. Please add items before checking out.");
        }

        User customer = cart.getUser();
        Order order = new Order();
        order.setUser(customer);
        order.setOrderNumber(orderNumberGenerator.generate());
        order.setStatus(OrderStatus.PENDING);
        order.setPaymentMethod(PaymentMethod.COD);
        order.setReceiverName(request.getReceiverName().trim());
        order.setReceiverPhone(request.getReceiverPhone().trim());
        order.setShippingAddress(request.getShippingAddress().trim());
        order.setOrderDate(LocalDateTime.now());

        BigDecimal totalAmount = BigDecimal.ZERO;

        for (CartItem cartItem : cart.getItems()) {
            Product product = productRepository.findByIdForUpdate(cartItem.getProduct().getId())
                    .orElseThrow(() -> new ResourceNotFoundException("Product not found."));

            if (!Boolean.TRUE.equals(product.getIsActive())) {
                throw new BadRequestException("Product is no longer available: " + product.getName());
            }
            if (product.getStock() < cartItem.getQuantity()) {
                throw new InsufficientStockException(
                        "Insufficient stock for " + product.getName() + ". Available: " + product.getStock());
            }

            product.setStock(product.getStock() - cartItem.getQuantity());
            productRepository.save(product);

            BigDecimal subtotal = product.getPrice().multiply(BigDecimal.valueOf(cartItem.getQuantity()));
            totalAmount = totalAmount.add(subtotal);

            OrderItem orderItem = new OrderItem();
            orderItem.setOrder(order);
            orderItem.setProduct(product);
            orderItem.setProductName(product.getName());
            orderItem.setQuantity(cartItem.getQuantity());
            orderItem.setUnitPrice(product.getPrice());
            orderItem.setSubtotal(subtotal);
            order.getItems().add(orderItem);
        }

        order.setTotalAmount(totalAmount);

        Payment payment = new Payment();
        payment.setOrder(order);
        payment.setAmount(totalAmount);
        payment.setPaymentMethod(PaymentMethod.COD);
        payment.setPaymentStatus(PaymentStatus.PENDING);
        order.setPayment(payment);

        OrderStatusHistory initialHistory = new OrderStatusHistory();
        initialHistory.setOrder(order);
        initialHistory.setUpdatedBy(customer);
        initialHistory.setOldStatus(null);
        initialHistory.setNewStatus(OrderStatus.PENDING);
        initialHistory.setRemarks("Order placed via Cash on Delivery (COD).");
        order.getStatusHistory().add(initialHistory);

        Order savedOrder = orderRepository.save(order);
        cartItemRepository.deleteByCartId(cart.getId());

        // Persist notifications (Phase 5 will also push via WebSocket AFTER_COMMIT)
        notificationService.createNotification(
                customer,
                "Order Placed Successfully",
                "Your order #" + savedOrder.getOrderNumber() + " ($" + savedOrder.getTotalAmount() + ") has been received.",
                "ORDER_PLACED"
        );

        for (User admin : userRepository.findByRoleAndIsActiveTrue(Role.ADMIN)) {
            notificationService.createNotification(
                    admin,
                    "New Order Received",
                    "Order #" + savedOrder.getOrderNumber() + " ($" + savedOrder.getTotalAmount() + ") placed by " + customer.getName() + ".",
                    "NEW_ORDER"
            );
        }

        return DtoMapper.toOrderDetailDto(savedOrder, savedOrder.getStatusHistory());
    }

    @Override
    public List<OrderDto> getCustomerOrders(Integer userId) {
        return orderRepository.findByUserIdWithDetails(userId)
                .stream()
                .map(DtoMapper::toOrderSummaryDto)
                .toList();
    }

    @Override
    public OrderDto getOrderDetail(Integer userId, boolean isAdmin, Integer orderId) {
        Order order = orderRepository.findByIdWithFullDetails(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with id: " + orderId));

        if (!isAdmin && !order.getUser().getId().equals(userId)) {
            throw new UnauthorizedException("You are not authorized to view this order.");
        }

        List<OrderStatusHistory> history = historyRepository.findByOrderIdWithUpdater(orderId);
        return DtoMapper.toOrderDetailDto(order, history);
    }

    @Override
    public List<OrderDto> getAllOrders() {
        return orderRepository.findAllWithDetails()
                .stream()
                .map(DtoMapper::toOrderSummaryDto)
                .toList();
    }

    @Override
    @Transactional
    public OrderDto updateOrderStatus(Integer adminUserId, Integer orderId, UpdateOrderStatusRequest request) {
        Order order = orderRepository.findByIdWithFullDetails(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with id: " + orderId));

        OrderStatus oldStatus = order.getStatus();
        OrderStatus newStatus = request.getStatus();

        if (oldStatus == newStatus) {
            throw new BadRequestException("Order is already in status: " + newStatus);
        }
        if (oldStatus == OrderStatus.CANCELLED || oldStatus == OrderStatus.DELIVERED) {
            throw new BadRequestException("Cannot change status of a " + oldStatus + " order.");
        }

        User admin = userRepository.findById(adminUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Admin user not found."));

        order.setStatus(newStatus);

        if (newStatus == OrderStatus.DELIVERED && order.getPayment() != null) {
            order.getPayment().setPaymentStatus(PaymentStatus.PAID);
            order.getPayment().setPaymentDate(LocalDateTime.now());
        } else if (newStatus == OrderStatus.CANCELLED) {
            for (OrderItem item : order.getItems()) {
                Product product = productRepository.findByIdForUpdate(item.getProduct().getId())
                        .orElseThrow(() -> new ResourceNotFoundException("Product not found."));
                product.setStock(product.getStock() + item.getQuantity());
                productRepository.save(product);
            }
            if (order.getPayment() != null) {
                order.getPayment().setPaymentStatus(PaymentStatus.FAILED);
            }
        }

        OrderStatusHistory history = new OrderStatusHistory();
        history.setOrder(order);
        history.setUpdatedBy(admin);
        history.setOldStatus(oldStatus);
        history.setNewStatus(newStatus);
        history.setRemarks(request.getRemarks());
        historyRepository.save(history);

        Order savedOrder = orderRepository.save(order);

        notificationService.createNotification(
                order.getUser(),
                "Order Status Updated",
                "Your order #" + order.getOrderNumber() + " status changed from " + oldStatus + " to " + newStatus + ".",
                "ORDER_STATUS"
        );

        List<OrderStatusHistory> fullHistory = historyRepository.findByOrderIdWithUpdater(orderId);
        return DtoMapper.toOrderDetailDto(savedOrder, fullHistory);
    }

    @Override
    public DashboardSummaryDto getDashboardSummary() {
        DashboardSummaryDto summary = new DashboardSummaryDto();
        summary.setTotalCustomers(userRepository.countByRole(Role.CUSTOMER));
        summary.setTotalActiveProducts(productRepository.countByIsActiveTrue());
        summary.setLowStockProducts(productRepository.countByStockLessThanEqualAndIsActiveTrue(LOW_STOCK_THRESHOLD));
        summary.setTotalActiveOrders(orderRepository.countActiveOrders());
        summary.setPendingOrders(orderRepository.countByStatus(OrderStatus.PENDING));
        summary.setTotalRevenue(orderRepository.sumTotalRevenueExcludingCancelled());
        return summary;
    }
}
