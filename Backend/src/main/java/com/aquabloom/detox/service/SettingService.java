package com.aquabloom.detox.service;

import com.aquabloom.detox.dto.ThemeDto;
import com.aquabloom.detox.dto.UpdateUserSettingRequest;
import com.aquabloom.detox.dto.UserDto;
import com.aquabloom.detox.dto.UserSettingDto;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

public interface SettingService {
    List<ThemeDto> getActiveThemes();
    UserSettingDto getUserSettings(Integer userId);
    UserSettingDto updateUserSettings(Integer userId, UpdateUserSettingRequest request);
    String storeProfileImage(MultipartFile file);
    String storeProductImage(MultipartFile file);
    UserDto updateMyProfileImage(Integer userId, MultipartFile file);
}
