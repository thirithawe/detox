package com.aquabloom.detox.controller;

import com.aquabloom.detox.dto.ApiResponse;
import com.aquabloom.detox.dto.UpdateProfileRequest;
import com.aquabloom.detox.dto.UserDto;
import com.aquabloom.detox.service.UserService;
import com.aquabloom.detox.util.SecurityUtils;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @PutMapping("/api/users/profile")
    public ResponseEntity<ApiResponse<UserDto>> updateProfile(@Valid @RequestBody UpdateProfileRequest request) {
        UserDto updated = userService.updateProfile(SecurityUtils.getCurrentUserId(), request);
        return ResponseEntity.ok(ApiResponse.ok("Profile updated successfully.", updated));
    }

    @GetMapping("/api/admin/customers")
    public ResponseEntity<ApiResponse<List<UserDto>>> getAllCustomers() {
        return ResponseEntity.ok(ApiResponse.ok(userService.getAllCustomers()));
    }

    @PatchMapping("/api/admin/customers/{id}/toggle")
    public ResponseEntity<ApiResponse<UserDto>> toggleCustomerStatus(@PathVariable Integer id) {
        return ResponseEntity.ok(ApiResponse.ok("Customer status updated.", userService.toggleCustomerStatus(id)));
    }
}
