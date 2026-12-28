package com.aquabloom.detox.controller;

import com.aquabloom.detox.dto.*;
import com.aquabloom.detox.service.SettingService;
import com.aquabloom.detox.util.SecurityUtils;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@RestController
public class SettingController {

    private final SettingService settingService;

    public SettingController(SettingService settingService) {
        this.settingService = settingService;
    }

    @GetMapping("/api/themes")
    public ResponseEntity<ApiResponse<List<ThemeDto>>> getActiveThemes() {
        return ResponseEntity.ok(ApiResponse.ok(settingService.getActiveThemes()));
    }

    @GetMapping("/api/settings")
    public ResponseEntity<ApiResponse<UserSettingDto>> getMySettings() {
        return ResponseEntity.ok(ApiResponse.ok(
                settingService.getUserSettings(SecurityUtils.getCurrentUserId())));
    }

    @PutMapping("/api/settings")
    public ResponseEntity<ApiResponse<UserSettingDto>> updateMySettings(
            @Valid @RequestBody UpdateUserSettingRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Settings updated successfully.",
                settingService.updateUserSettings(SecurityUtils.getCurrentUserId(), request)));
    }

    @PostMapping("/api/auth/upload-profile")
    public ResponseEntity<ApiResponse<Map<String, String>>> uploadProfileOnRegister(
            @RequestParam("file") MultipartFile file) {
        String url = settingService.storeProfileImage(file);
        return ResponseEntity.ok(ApiResponse.ok("Profile image uploaded.", Map.of("url", url)));
    }

    @PostMapping("/api/users/profile/image")
    public ResponseEntity<ApiResponse<UserDto>> uploadAndSaveMyProfileImage(
            @RequestParam("file") MultipartFile file) {
        UserDto updated = settingService.updateMyProfileImage(SecurityUtils.getCurrentUserId(), file);
        return ResponseEntity.ok(ApiResponse.ok("Profile image updated.", updated));
    }
}
