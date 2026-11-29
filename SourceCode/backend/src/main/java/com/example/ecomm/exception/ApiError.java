package com.example.ecomm.exception;

import java.time.LocalDateTime;
import java.util.Map;

public record ApiError(
        LocalDateTime timestamp,
        int status,
        String error,
        String code,
        String message,
        String path,
        Long retryAfterMinutes,
        Map<String, String> validationErrors
) {
    public ApiError(int status, String error, String code, String message, String path) {
        this(LocalDateTime.now(), status, error, code, message, path, null, null);
    }

    public ApiError(int status, String error, String code, String message, String path, Long retryAfterMinutes) {
        this(LocalDateTime.now(), status, error, code, message, path, retryAfterMinutes, null);
    }

    public ApiError(int status, String error, String code, String message, String path, Map<String, String> validationErrors) {
        this(LocalDateTime.now(), status, error, code, message, path, null, validationErrors);
    }
}
