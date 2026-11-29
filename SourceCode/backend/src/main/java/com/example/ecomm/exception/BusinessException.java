package com.example.ecomm.exception;

import org.springframework.http.HttpStatus;

public class BusinessException extends RuntimeException {
    private final String code;
    private final HttpStatus status;
    private final Long retryAfterMinutes;

    public BusinessException(String code, String message, HttpStatus status) {
        this(code, message, status, null);
    }

    public BusinessException(String code, String message, HttpStatus status, Long retryAfterMinutes) {
        super(message);
        this.code = code;
        this.status = status;
        this.retryAfterMinutes = retryAfterMinutes;
    }

    public String getCode() { return code; }
    public HttpStatus getStatus() { return status; }
    public Long getRetryAfterMinutes() { return retryAfterMinutes; }
}
