package com.aquabloom.detox.util;

import com.aquabloom.detox.exception.UnauthorizedException;
import com.aquabloom.detox.security.CustomUserDetails;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

public final class SecurityUtils {

    private SecurityUtils() {}

    public static CustomUserDetails getCurrentUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !(auth.getPrincipal() instanceof CustomUserDetails userDetails)) {
            throw new UnauthorizedException("User is not authenticated.");
        }
        return userDetails;
    }

    public static Integer getCurrentUserId() {
        return getCurrentUser().getId();
    }
}
