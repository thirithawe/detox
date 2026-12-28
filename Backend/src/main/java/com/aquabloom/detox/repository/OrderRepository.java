package com.aquabloom.detox.repository;

import com.aquabloom.detox.entity.Order;
import com.aquabloom.detox.entity.OrderStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

public interface OrderRepository extends JpaRepository<Order, Integer> {

    @Query("""
        SELECT DISTINCT o FROM Order o
        JOIN FETCH o.user
        LEFT JOIN FETCH o.payment
        WHERE o.user.id = :userId
        ORDER BY o.orderDate DESC
    """)
    List<Order> findByUserIdWithDetails(@Param("userId") Integer userId);

    @Query("""
        SELECT DISTINCT o FROM Order o
        JOIN FETCH o.user
        LEFT JOIN FETCH o.payment
        ORDER BY o.orderDate DESC
    """)
    List<Order> findAllWithDetails();

    @Query("""
        SELECT DISTINCT o FROM Order o
        JOIN FETCH o.user
        LEFT JOIN FETCH o.payment
        LEFT JOIN FETCH o.items i
        LEFT JOIN FETCH i.product
        WHERE o.id = :id
    """)
    Optional<Order> findByIdWithFullDetails(@Param("id") Integer id);

    Optional<Order> findByOrderNumber(String orderNumber);

    long countByStatus(OrderStatus status);

    @Query("SELECT COALESCE(SUM(o.totalAmount), 0) FROM Order o WHERE o.status <> 'CANCELLED'")
    BigDecimal sumTotalRevenueExcludingCancelled();

    @Query("SELECT COUNT(o) FROM Order o WHERE o.status <> 'CANCELLED'")
    long countActiveOrders();
}
