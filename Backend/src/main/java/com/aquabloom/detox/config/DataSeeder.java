package com.aquabloom.detox.config;

import com.aquabloom.detox.entity.Cart;
import com.aquabloom.detox.entity.Role;
import com.aquabloom.detox.entity.User;
import com.aquabloom.detox.repository.CartRepository;
import com.aquabloom.detox.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
@Order(2)
public class DataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    private final UserRepository userRepository;
    private final CartRepository cartRepository;
    private final PasswordEncoder passwordEncoder;
    private final boolean seedEnabled;

    public DataSeeder(
            UserRepository userRepository,
            CartRepository cartRepository,
            PasswordEncoder passwordEncoder,
            @Value("${app.seed.enabled:true}") boolean seedEnabled) {
        this.userRepository = userRepository;
        this.cartRepository = cartRepository;
        this.passwordEncoder = passwordEncoder;
        this.seedEnabled = seedEnabled;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (!seedEnabled) {
            return;
        }

        ensureDemoUser("AquaBloom Admin", "admin@aquabloom.com", "Admin@123", "09-111-222-333", Role.ADMIN);
        ensureDemoUser("Aung Min", "aung@aquabloom.com", "Customer@123", "09-444-555-666", Role.CUSTOMER);
        ensureDemoUser("Su Myat", "su@aquabloom.com", "Customer@123", "09-777-888-999", Role.CUSTOMER);
    }

    private void ensureDemoUser(String name, String email, String rawPassword, String phone, Role role) {
        User user = userRepository.findByEmail(email).orElse(null);
        if (user == null) {
            user = new User();
            user.setName(name);
            user.setEmail(email);
            user.setPassword(passwordEncoder.encode(rawPassword));
            user.setPhone(phone);
            user.setRole(role);
            user.setIsActive(true);
            user = userRepository.save(user);
            log.info("Seeded demo {} user: {}", role, email);
        } else if (user.getPassword() != null && user.getPassword().startsWith("$2a$10$SEEDED_")) {
            user.setPassword(passwordEncoder.encode(rawPassword));
            user = userRepository.save(user);
            log.info("Updated BCrypt password for seeded {} user: {}", role, email);
        }

        if (role == Role.CUSTOMER && cartRepository.findByUserId(user.getId()).isEmpty()) {
            Cart cart = new Cart();
            cart.setUser(user);
            cartRepository.save(cart);
        }
    }
}
