package com.aquabloom.detox.service.impl;

import com.aquabloom.detox.dto.AuthRequest;
import com.aquabloom.detox.dto.AuthResponse;
import com.aquabloom.detox.dto.RegisterRequest;
import com.aquabloom.detox.dto.UserDto;
import com.aquabloom.detox.entity.Cart;
import com.aquabloom.detox.entity.Role;
import com.aquabloom.detox.entity.User;
import com.aquabloom.detox.exception.BadRequestException;
import com.aquabloom.detox.exception.ResourceNotFoundException;
import com.aquabloom.detox.repository.CartRepository;
import com.aquabloom.detox.repository.UserRepository;
import com.aquabloom.detox.security.CustomUserDetails;
import com.aquabloom.detox.security.JwtUtil;
import com.aquabloom.detox.service.AuthService;
import com.aquabloom.detox.service.SettingService;
import com.aquabloom.detox.util.DtoMapper;
import com.aquabloom.detox.util.SecurityUtils;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;
    private final CartRepository cartRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtUtil jwtUtil;
    private final SettingService settingService;

    public AuthServiceImpl(
            UserRepository userRepository,
            CartRepository cartRepository,
            PasswordEncoder passwordEncoder,
            AuthenticationManager authenticationManager,
            JwtUtil jwtUtil,
            SettingService settingService) {
        this.userRepository = userRepository;
        this.cartRepository = cartRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.jwtUtil = jwtUtil;
        this.settingService = settingService;
    }

    @Override
    @Transactional
    public AuthResponse register(RegisterRequest request) {
        String normalizedEmail = request.getEmail().trim().toLowerCase();
        if (userRepository.existsByEmail(normalizedEmail)) {
            throw new BadRequestException("Email is already registered.");
        }

        User user = new User();
        user.setName(request.getName().trim());
        user.setEmail(normalizedEmail);
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setPhone(request.getPhone());
        user.setProfileImage(request.getProfileImage());
        user.setRole(Role.CUSTOMER);
        user.setIsActive(true);
        user = userRepository.save(user);

        Cart cart = new Cart();
        cart.setUser(user);
        cartRepository.save(cart);

        settingService.getUserSettings(user.getId());

        CustomUserDetails userDetails = new CustomUserDetails(user);
        String token = jwtUtil.generateToken(userDetails);
        return new AuthResponse(token, DtoMapper.toUserDto(user));
    }

    @Override
    public AuthResponse login(AuthRequest request) {
        String normalizedEmail = request.getEmail().trim().toLowerCase();
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(normalizedEmail, request.getPassword())
        );

        CustomUserDetails userDetails = (CustomUserDetails) authentication.getPrincipal();
        User user = userRepository.findById(userDetails.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));

        String token = jwtUtil.generateToken(userDetails);
        return new AuthResponse(token, DtoMapper.toUserDto(user));
    }

    @Override
    public UserDto getCurrentUserProfile() {
        Integer userId = SecurityUtils.getCurrentUserId();
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        return DtoMapper.toUserDto(user);
    }
}
