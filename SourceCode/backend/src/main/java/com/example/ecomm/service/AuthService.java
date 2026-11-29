package com.example.ecomm.service;

import com.example.ecomm.dto.AuthDTOs.*;
import com.example.ecomm.exception.BusinessException;
import com.example.ecomm.model.User;
import com.example.ecomm.repository.UserRepository;
import com.example.ecomm.security.JwtService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.regex.Pattern;

@Service
public class AuthService {

    private static final int MAX_FAILED_ATTEMPTS = 5;
    private static final int LOCK_DURATION_MINUTES = 15;
    private static final Pattern STRICT_EMAIL_PATTERN =
            Pattern.compile("^[^\\s@]+@[^\\s@]+\\.[^\\s@]{2,}$");
    private static final Pattern TR_PHONE_PATTERN =
            Pattern.compile("^0\\d{10}$");

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final String adminAccessKey;

    public AuthService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            @Value("${app.admin.access-key:GM-ADMIN-2026}") String adminAccessKey
    ) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.adminAccessKey = adminAccessKey;
    }

    @Transactional
    public AuthResponse register(RegisterRequest req) {
        String normalizedEmail = req.email().trim().toLowerCase();
        if (!STRICT_EMAIL_PATTERN.matcher(normalizedEmail).matches()) {
            throw new BusinessException("INVALID_EMAIL", "Invalid email format.", HttpStatus.BAD_REQUEST);
        }

        String normalizedPhone = req.phone() != null ? req.phone().replaceAll("\\D", "") : "";
        if (!normalizedPhone.isEmpty() && !TR_PHONE_PATTERN.matcher(normalizedPhone).matches()) {
            throw new BusinessException("INVALID_PHONE", "Phone must be 11 digits starting with 0.", HttpStatus.BAD_REQUEST);
        }

        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new BusinessException("EMAIL_ALREADY_EXISTS", "An account with this email already exists.", HttpStatus.CONFLICT);
        }

        User user = new User();
        user.setFullName(req.fullName().trim());
        user.setEmail(normalizedEmail);
        user.setPhone(normalizedPhone.isEmpty() ? null : normalizedPhone);
        user.setPasswordHash(passwordEncoder.encode(req.password()));
        user.setRole("USER");

        User saved = userRepository.save(user);
        String token = jwtService.generateToken(saved.getId(), saved.getEmail(), saved.getRole());
        return new AuthResponse(token, UserProfileDTO.fromEntity(saved));
    }

    @Transactional(noRollbackFor = BusinessException.class)
    public AuthResponse login(LoginRequest req) {
        String normalizedEmail = req.email().trim().toLowerCase();
        User user = userRepository.findByEmailIgnoreCase(normalizedEmail)
                .orElseThrow(() -> new BusinessException("INVALID_CREDENTIALS", "Invalid email or password.", HttpStatus.UNAUTHORIZED));

        if ("ADMIN".equalsIgnoreCase(user.getRole())) {
            throw new BusinessException("ADMIN_PORTAL_REQUIRED", "Please use the dedicated Admin Portal to sign in.", HttpStatus.FORBIDDEN);
        }

        ensureNotLocked(user);

        if (!passwordEncoder.matches(req.password(), user.getPasswordHash())) {
            recordFailedAttempt(user);
            throw new BusinessException("INVALID_CREDENTIALS", "Invalid email or password.", HttpStatus.UNAUTHORIZED);
        }

        resetLockState(user);
        String token = jwtService.generateToken(user.getId(), user.getEmail(), user.getRole());
        return new AuthResponse(token, UserProfileDTO.fromEntity(user));
    }

    @Transactional(noRollbackFor = BusinessException.class)
    public AuthResponse adminLogin(AdminLoginRequest req) {
        String normalizedEmail = req.email().trim().toLowerCase();
        User user = userRepository.findByEmailIgnoreCase(normalizedEmail).orElse(null);

        if (user != null && "ADMIN".equalsIgnoreCase(user.getRole())) {
            ensureNotLocked(user);
        }

        boolean keyValid = adminAccessKey.equals(req.accessKey().trim());
        boolean credsValid = user != null
                && "ADMIN".equalsIgnoreCase(user.getRole())
                && passwordEncoder.matches(req.password(), user.getPasswordHash());

        if (!keyValid || !credsValid) {
            if (user != null && "ADMIN".equalsIgnoreCase(user.getRole())) {
                recordFailedAttempt(user);
            }
            throw new BusinessException(
                    "INVALID_ADMIN_CREDENTIALS",
                    "Invalid administrator credentials or security key.",
                    HttpStatus.UNAUTHORIZED
            );
        }

        resetLockState(user);
        String token = jwtService.generateToken(user.getId(), user.getEmail(), user.getRole());
        return new AuthResponse(token, UserProfileDTO.fromEntity(user));
    }

    public MessageResponse forgotPassword(ForgotPasswordRequest req) {
        // Simulation only: no email is actually dispatched and no reset link is returned.
        return new MessageResponse("Password reset instructions have been sent if the account exists.");
    }

    @Transactional(readOnly = true)
    public UserProfileDTO getProfile(User user) {
        return UserProfileDTO.fromEntity(user);
    }

    @Transactional
    public AuthResponse updateProfile(User currentUser, UpdateProfileRequest req) {
        User user = userRepository.findById(currentUser.getId())
                .orElseThrow(() -> new BusinessException("USER_NOT_FOUND", "User not found.", HttpStatus.NOT_FOUND));

        // Require current password verification for EVERY account change
        if (!passwordEncoder.matches(req.currentPassword(), user.getPasswordHash())) {
            throw new BusinessException("INVALID_CURRENT_PASSWORD", "Current password is incorrect.", HttpStatus.UNAUTHORIZED);
        }

        // Validate email format & uniqueness
        String normalizedEmail = req.email().trim().toLowerCase();
        if (!STRICT_EMAIL_PATTERN.matcher(normalizedEmail).matches()) {
            throw new BusinessException("INVALID_EMAIL", "Invalid email format.", HttpStatus.BAD_REQUEST);
        }
        if (!normalizedEmail.equalsIgnoreCase(user.getEmail())
                && userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new BusinessException("EMAIL_ALREADY_EXISTS", "This email is already in use.", HttpStatus.CONFLICT);
        }

        // Validate phone format if provided
        String normalizedPhone = req.phone() != null ? req.phone().replaceAll("\\D", "") : "";
        if (!normalizedPhone.isEmpty() && !TR_PHONE_PATTERN.matcher(normalizedPhone).matches()) {
            throw new BusinessException("INVALID_PHONE", "Phone must be 11 digits starting with 0.", HttpStatus.BAD_REQUEST);
        }

        // Optional password change with 2nd confirmation
        boolean wantsPasswordChange = req.newPassword() != null && !req.newPassword().isBlank();
        if (wantsPasswordChange) {
            if (req.newPassword().length() < 6) {
                throw new BusinessException("PASSWORD_TOO_SHORT", "New password must be at least 6 characters.", HttpStatus.BAD_REQUEST);
            }
            if (req.confirmNewPassword() == null || !req.newPassword().equals(req.confirmNewPassword())) {
                throw new BusinessException("PASSWORD_MISMATCH", "New passwords do not match.", HttpStatus.BAD_REQUEST);
            }
            user.setPasswordHash(passwordEncoder.encode(req.newPassword()));
        }

        user.setFullName(req.fullName().trim());
        user.setEmail(normalizedEmail);
        user.setPhone(normalizedPhone.isEmpty() ? null : normalizedPhone);
        user.setCity(req.city() != null ? req.city().trim() : null);
        user.setDistrict(req.district() != null ? req.district().trim() : null);
        user.setAddressLine(req.addressLine() != null ? req.addressLine().trim() : null);

        User saved = userRepository.save(user);
        String freshToken = jwtService.generateToken(saved.getId(), saved.getEmail(), saved.getRole());
        return new AuthResponse(freshToken, UserProfileDTO.fromEntity(saved));
    }

    private void ensureNotLocked(User user) {
        LocalDateTime lockUntil = user.getLockUntil();
        if (lockUntil != null && lockUntil.isAfter(LocalDateTime.now())) {
            long remainingSeconds = Duration.between(LocalDateTime.now(), lockUntil).getSeconds();
            long remainingMinutes = Math.max(1, (long) Math.ceil(remainingSeconds / 60.0));
            throw new BusinessException(
                    "ACCOUNT_LOCKED",
                    "Account is temporarily locked due to too many failed login attempts.",
                    HttpStatus.LOCKED,
                    remainingMinutes
            );
        }
    }

    private void recordFailedAttempt(User user) {
        int attempts = user.getFailedLoginAttempts() + 1;
        if (attempts >= MAX_FAILED_ATTEMPTS) {
            user.setFailedLoginAttempts(0);
            user.setLockUntil(LocalDateTime.now().plusMinutes(LOCK_DURATION_MINUTES));
            userRepository.save(user);
            throw new BusinessException(
                    "ACCOUNT_LOCKED",
                    "Account is temporarily locked due to too many failed login attempts.",
                    HttpStatus.LOCKED,
                    (long) LOCK_DURATION_MINUTES
            );
        } else {
            user.setFailedLoginAttempts(attempts);
            userRepository.save(user);
        }
    }

    private void resetLockState(User user) {
        if (user.getFailedLoginAttempts() > 0 || user.getLockUntil() != null) {
            user.setFailedLoginAttempts(0);
            user.setLockUntil(null);
            userRepository.save(user);
        }
    }
}
