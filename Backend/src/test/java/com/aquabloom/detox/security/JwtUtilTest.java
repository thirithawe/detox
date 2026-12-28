package com.aquabloom.detox.security;

import com.aquabloom.detox.entity.Role;
import com.aquabloom.detox.entity.User;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class JwtUtilTest {

    private JwtUtil jwtUtil;
    private CustomUserDetails userDetails;

    @BeforeEach
    void setUp() {
        String secret = "AquaBloomDetoxWaterShopTestSecretKey2026ForJWTSigningMustBeLongEnough";
        jwtUtil = new JwtUtil(secret, 3600000L);

        User user = new User();
        user.setId(10);
        user.setName("Test Customer");
        user.setEmail("test@aquabloom.com");
        user.setPassword("encoded");
        user.setRole(Role.CUSTOMER);
        user.setIsActive(true);
        userDetails = new CustomUserDetails(user);
    }

    @Test
    void generateAndValidateToken_shouldSucceed() {
        String token = jwtUtil.generateToken(userDetails);

        assertNotNull(token);
        assertTrue(jwtUtil.validateToken(token));
        assertEquals("test@aquabloom.com", jwtUtil.extractEmail(token));
    }

    @Test
    void validateToken_shouldRejectTamperedToken() {
        String token = jwtUtil.generateToken(userDetails) + "tamper";
        assertFalse(jwtUtil.validateToken(token));
    }
}
