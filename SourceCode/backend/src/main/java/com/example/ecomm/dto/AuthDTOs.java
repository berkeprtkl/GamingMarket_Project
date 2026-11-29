package com.example.ecomm.dto;

import com.example.ecomm.model.User;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.time.LocalDateTime;

public final class AuthDTOs {

    private AuthDTOs() {}

    public record RegisterRequest(
            @NotBlank(message = "Full name is required")
            @Size(min = 2, max = 100)
            String fullName,

            @NotBlank(message = "Email is required")
            @Email(message = "Invalid email format")
            String email,

            @Pattern(regexp = "^$|^0\\d{10}$", message = "INVALID_PHONE")
            String phone,

            @NotBlank(message = "Password is required")
            @Size(min = 6, max = 100, message = "Password must be at least 6 characters")
            String password
    ) {}

    public record LoginRequest(
            @NotBlank(message = "Email is required")
            @Email(message = "Invalid email format")
            String email,

            @NotBlank(message = "Password is required")
            String password
    ) {}

    public record AdminLoginRequest(
            @NotBlank(message = "Email is required")
            @Email(message = "Invalid email format")
            String email,

            @NotBlank(message = "Password is required")
            String password,

            @NotBlank(message = "Admin access key is required")
            String accessKey
    ) {}

    public record ForgotPasswordRequest(
            @NotBlank(message = "Email is required")
            @Email(message = "Invalid email format")
            String email
    ) {}

    public record UpdateProfileRequest(
            @NotBlank(message = "Full name is required")
            @Size(min = 2, max = 100)
            String fullName,

            @NotBlank(message = "Email is required")
            @Email(message = "INVALID_EMAIL")
            String email,

            @Pattern(regexp = "^$|^0\\d{10}$", message = "INVALID_PHONE")
            String phone,

            String city,
            String district,
            String addressLine,

            @NotBlank(message = "CURRENT_PASSWORD_REQUIRED")
            String currentPassword,

            String newPassword,
            String confirmNewPassword
    ) {}

    public record UserProfileDTO(
            Long id,
            String fullName,
            String email,
            String phone,
            String city,
            String district,
            String addressLine,
            String role,
            LocalDateTime createdAt
    ) {
        public static UserProfileDTO fromEntity(User u) {
            return new UserProfileDTO(
                    u.getId(),
                    u.getFullName(),
                    u.getEmail(),
                    u.getPhone(),
                    u.getCity(),
                    u.getDistrict(),
                    u.getAddressLine(),
                    u.getRole(),
                    u.getCreatedAt()
            );
        }
    }

    public record AuthResponse(
            String token,
            UserProfileDTO user
    ) {}

    public record MessageResponse(
            String message
    ) {}
}
