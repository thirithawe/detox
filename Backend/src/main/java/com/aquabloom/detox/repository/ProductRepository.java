package com.aquabloom.detox.repository;

import com.aquabloom.detox.entity.Product;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface ProductRepository extends JpaRepository<Product, Integer> {

    @Query("""
        SELECT p FROM Product p
        JOIN FETCH p.category c
        WHERE p.isActive = true AND c.isActive = true
          AND (:categoryId IS NULL OR c.id = :categoryId)
          AND (:keyword IS NULL OR LOWER(p.name) LIKE LOWER(CONCAT('%', :keyword, '%'))
               OR LOWER(p.description) LIKE LOWER(CONCAT('%', :keyword, '%')))
        ORDER BY p.createdAt DESC
    """)
    List<Product> searchActiveProducts(@Param("keyword") String keyword, @Param("categoryId") Integer categoryId);

    @Query("SELECT p FROM Product p JOIN FETCH p.category ORDER BY p.createdAt DESC")
    List<Product> findAllWithCategory();

    @Query("SELECT p FROM Product p JOIN FETCH p.category WHERE p.id = :id")
    Optional<Product> findByIdWithCategory(@Param("id") Integer id);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT p FROM Product p WHERE p.id = :id")
    Optional<Product> findByIdForUpdate(@Param("id") Integer id);

    long countByIsActiveTrue();
    long countByStockLessThanEqualAndIsActiveTrue(Integer threshold);
}
