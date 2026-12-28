package com.aquabloom.detox.repository;

import com.aquabloom.detox.entity.OrderStatusHistory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface OrderStatusHistoryRepository extends JpaRepository<OrderStatusHistory, Integer> {

    @Query("""
        SELECT h FROM OrderStatusHistory h
        JOIN FETCH h.updatedBy
        WHERE h.order.id = :orderId
        ORDER BY h.createdAt ASC
    """)
    List<OrderStatusHistory> findByOrderIdWithUpdater(@Param("orderId") Integer orderId);
}
