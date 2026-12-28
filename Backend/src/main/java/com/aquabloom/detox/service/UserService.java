package com.aquabloom.detox.service;

import com.aquabloom.detox.dto.UpdateProfileRequest;
import com.aquabloom.detox.dto.UserDto;

import java.util.List;

public interface UserService {
    UserDto updateProfile(Integer userId, UpdateProfileRequest request);
    List<UserDto> getAllCustomers();
    UserDto toggleCustomerStatus(Integer customerId);
}
