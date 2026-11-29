package com.example.ecomm.config;

import com.example.ecomm.model.Coupon;
import com.example.ecomm.model.User;
import com.example.ecomm.repository.CouponRepository;
import com.example.ecomm.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.math.BigDecimal;

@Configuration
public class DataInitializer {

    @Value("${app.admin.email:admin@gamingmarket.com}")
    private String adminEmail;

    @Value("${app.admin.password:Admin123!}")
    private String adminPassword;

    @Bean
    public CommandLineRunner seedInitialData(
            CouponRepository couponRepository,
            UserRepository userRepository,
            PasswordEncoder passwordEncoder
    ) {
        return args -> {
            if (couponRepository.count() == 0) {
                couponRepository.save(new Coupon("GAMER10", 10, new BigDecimal("1000.00"), true));
                couponRepository.save(new Coupon("WELCOME15", 15, new BigDecimal("2500.00"), true));
            }

            if (!userRepository.existsByEmailIgnoreCase(adminEmail)) {
                User admin = new User();
                admin.setFullName("GamingMarket Admin");
                admin.setEmail(adminEmail.trim().toLowerCase());
                admin.setPasswordHash(passwordEncoder.encode(adminPassword));
                admin.setRole("ADMIN");
                userRepository.save(admin);
            }
        };
    }
}
