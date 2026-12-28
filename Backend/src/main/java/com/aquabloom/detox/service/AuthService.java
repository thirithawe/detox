package com.aquabloom.detox.service;

import com.aquabloom.detox.dto.AuthRequest;
import com.aquabloom.detox.dto.AuthResponse;
import com.aquabloom.detox.dto.RegisterRequest;
import com.aquabloom.detox.dto.UserDto;

public interface AuthService {
    AuthResponse register(RegisterRequest request);
    AuthResponse login(AuthRequest request);
    UserDto getCurrentUserProfile();
}
