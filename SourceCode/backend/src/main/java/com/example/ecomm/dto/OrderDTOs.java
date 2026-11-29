package com.example.ecomm.dto;

import com.example.ecomm.model.Order;
import com.example.ecomm.model.OrderItem;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public final class OrderDTOs {

    private OrderDTOs() {}

    public record OrderItemRequest(
            @NotNull Long productId,
            @NotNull @Min(1) Integer quantity
    ) {}

    public record CreateOrderRequest(
            @NotBlank String fullName,
            @NotBlank @Email String email,
            @NotBlank String phone,
            @NotBlank String city,
            @NotBlank String district,
            @NotBlank String addressLine,
            String couponCode,
            @NotEmpty @Valid List<OrderItemRequest> items
    ) {}

    public record OrderItemDTO(
            Long productId,
            String productName,
            String productImage,
            BigDecimal unitPrice,
            Integer quantity,
            BigDecimal lineTotal
    ) {
        public static OrderItemDTO fromEntity(OrderItem i) {
            return new OrderItemDTO(
                    i.getProductId(),
                    i.getProductName(),
                    i.getProductImage(),
                    i.getUnitPrice(),
                    i.getQuantity(),
                    i.getLineTotal()
            );
        }
    }

    public record CancelOrderRequest(
            @NotBlank(message = "Cancellation reason is required")
            String reason
    ) {}

    public record OrderDTO(
            Long id,
            String orderNumber,
            String fullName,
            String email,
            String phone,
            String city,
            String district,
            String addressLine,
            BigDecimal subtotal,
            BigDecimal discountAmount,
            BigDecimal shippingCost,
            BigDecimal totalAmount,
            String couponCode,
            String status,
            String cancellationReason,
            LocalDateTime cancelledAt,
            LocalDateTime createdAt,
            List<OrderItemDTO> items
    ) {
        public static OrderDTO fromEntity(Order o) {
            return new OrderDTO(
                    o.getId(),
                    o.getOrderNumber(),
                    o.getFullName(),
                    o.getEmail(),
                    o.getPhone(),
                    o.getCity(),
                    o.getDistrict(),
                    o.getAddressLine(),
                    o.getSubtotal(),
                    o.getDiscountAmount(),
                    o.getShippingCost(),
                    o.getTotalAmount(),
                    o.getCouponCode(),
                    o.getStatus(),
                    o.getCancellationReason(),
                    o.getCancelledAt(),
                    o.getCreatedAt(),
                    o.getItems().stream().map(OrderItemDTO::fromEntity).toList()
            );
        }

        public static OrderDTO forPublicTracking(Order o) {
            return new OrderDTO(
                    o.getId(),
                    o.getOrderNumber(),
                    maskName(o.getFullName()),
                    null,
                    null,
                    o.getCity(),
                    o.getDistrict(),
                    null,
                    o.getSubtotal(),
                    o.getDiscountAmount(),
                    o.getShippingCost(),
                    o.getTotalAmount(),
                    o.getCouponCode(),
                    o.getStatus(),
                    o.getCancellationReason(),
                    o.getCancelledAt(),
                    o.getCreatedAt(),
                    o.getItems().stream().map(OrderItemDTO::fromEntity).toList()
            );
        }

        private static String maskName(String fullName) {
            if (fullName == null || fullName.isBlank()) return "***";
            String[] parts = fullName.trim().split("\\s+");
            StringBuilder sb = new StringBuilder();
            for (int i = 0; i < parts.length; i++) {
                if (i > 0) sb.append(" ");
                String p = parts[i];
                sb.append(p.charAt(0)).append("***");
            }
            return sb.toString();
        }
    }

    public record CouponValidationDTO(
            boolean valid,
            String code,
            int discountPercent,
            BigDecimal discountAmount,
            BigDecimal minOrderAmount,
            String message
    ) {}
}
