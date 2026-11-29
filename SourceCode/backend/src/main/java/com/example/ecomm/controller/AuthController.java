package com.example.ecomm.controller;

import com.example.ecomm.dto.AuthDTOs.*;
import com.example.ecomm.model.User;
import com.example.ecomm.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@Tag(name = "Authentication & Profile", description = "Register, login, password reset simulation, and profile management")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register")
    @Operation(summary = "Register a new user account")
    public ResponseEntity<AuthResponse> register(@Valid @RequestBody RegisterRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(authService.register(request));
    }

    @PostMapping("/login")
    @Operation(summary = "Customer login with email and password")
    public AuthResponse login(@Valid @RequestBody LoginRequest request) {
        return authService.login(request);
    }

    @PostMapping("/admin-login")
    @Operation(summary = "Administrator portal login requiring email, password, and security key")
    public AuthResponse adminLogin(@Valid @RequestBody AdminLoginRequest request) {
        return authService.adminLogin(request);
    }

    @PostMapping("/forgot-password")
    @Operation(summary = "Simulate sending a password reset link")
    public MessageResponse forgotPassword(@Valid @RequestBody ForgotPasswordRequest request) {
        return authService.forgotPassword(request);
    }

    @GetMapping("/me")
    @Operation(summary = "Get current authenticated user profile")
    public UserProfileDTO getMe(@AuthenticationPrincipal User user) {
        return authService.getProfile(user);
    }

    @PutMapping("/me")
    @Operation(summary = "Update current authenticated user profile (requires current password)")
    public AuthResponse updateMe(
            @AuthenticationPrincipal User user,
            @Valid @RequestBody UpdateProfileRequest request
    ) {
        return authService.updateProfile(user, request);
    }
}
