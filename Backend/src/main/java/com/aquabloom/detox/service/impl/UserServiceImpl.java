package com.aquabloom.detox.service.impl;

import com.aquabloom.detox.dto.UpdateProfileRequest;
import com.aquabloom.detox.dto.UserDto;
import com.aquabloom.detox.entity.Role;
import com.aquabloom.detox.entity.User;
import com.aquabloom.detox.exception.BadRequestException;
import com.aquabloom.detox.exception.ResourceNotFoundException;
import com.aquabloom.detox.repository.UserRepository;
import com.aquabloom.detox.service.UserService;
import com.aquabloom.detox.util.DtoMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class UserServiceImpl implements UserService {

    private final UserRepository userRepository;

    public UserServiceImpl(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @Override
    @Transactional
    public UserDto updateProfile(Integer userId, UpdateProfileRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));

        user.setName(request.getName().trim());
        user.setPhone(request.getPhone());
        user.setProfileImage(request.getProfileImage());
        return DtoMapper.toUserDto(userRepository.save(user));
    }

    @Override
    public List<UserDto> getAllCustomers() {
        return userRepository.findByRoleOrderByCreatedAtDesc(Role.CUSTOMER)
                .stream()
                .map(DtoMapper::toUserDto)
                .toList();
    }

    @Override
    @Transactional
    public UserDto toggleCustomerStatus(Integer customerId) {
        User customer = userRepository.findById(customerId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found with id: " + customerId));

        if (customer.getRole() != Role.CUSTOMER) {
            throw new BadRequestException("Cannot toggle status of a non-customer account.");
        }

        customer.setIsActive(!Boolean.TRUE.equals(customer.getIsActive()));
        return DtoMapper.toUserDto(userRepository.save(customer));
    }
}
