package com.aquabloom.detox.repository;

import com.aquabloom.detox.entity.UserSetting;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface UserSettingRepository extends JpaRepository<UserSetting, Integer> {
    Optional<UserSetting> findByUserId(Integer userId);
}
