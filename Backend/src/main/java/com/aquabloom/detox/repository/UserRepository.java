package com.aquabloom.detox.repository;

import com.aquabloom.detox.entity.Role;
import com.aquabloom.detox.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Integer> {
    Optional<User> findByEmail(String email);
    boolean existsByEmail(String email);
    List<User> findByRoleOrderByCreatedAtDesc(Role role);
    List<User> findByRoleAndIsActiveTrue(Role role);
    long countByRole(Role role);
}
