package com.aquabloom.detox.repository;

import com.aquabloom.detox.entity.Theme;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ThemeRepository extends JpaRepository<Theme, Integer> {
    List<Theme> findByIsActiveTrueOrderByIdAsc();
    Optional<Theme> findByCode(String code);
}
