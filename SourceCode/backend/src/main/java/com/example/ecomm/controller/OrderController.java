package com.example.ecomm.controller;

import com.example.ecomm.dto.OrderDTOs.*;
import com.example.ecomm.model.User;
import com.example.ecomm.service.OrderService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@Tag(name = "Orders & Coupons", description = "Order creation, tracking, history, and coupon validation")
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @PostMapping("/api/orders")
    @Operation(summary = "Create a new order with server-side stock and price validation")
    public ResponseEntity<OrderDTO> createOrder(
            @AuthenticationPrincipal User user,
            @Valid @RequestBody CreateOrderRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(orderService.createOrder(user, request));
    }

    @GetMapping("/api/orders/my")
    @Operation(summary = "Get current authenticated user's order history")
    public List<OrderDTO> getMyOrders(@AuthenticationPrincipal User user) {
        return orderService.getMyOrders(user);
    }

    @GetMapping("/api/orders/track/{orderNumber}")
    @Operation(summary = "Track an order by its order number")
    public OrderDTO trackOrder(@PathVariable String orderNumber) {
        return orderService.trackOrder(orderNumber);
    }

    @PostMapping("/api/orders/{orderId}/cancel")
    @Operation(summary = "Cancel an unshipped order with a reason and restore stock")
    public OrderDTO cancelOrder(
            @AuthenticationPrincipal User user,
            @PathVariable Long orderId,
            @Valid @RequestBody CancelOrderRequest request
    ) {
        return orderService.cancelOrder(user, orderId, request.reason());
    }

    @GetMapping("/api/coupons/validate")
    @Operation(summary = "Validate a coupon code against a cart subtotal")
    public CouponValidationDTO validateCoupon(
            @RequestParam String code,
            @RequestParam BigDecimal subtotal
    ) {
        return orderService.validateCoupon(code, subtotal);
    }
}
