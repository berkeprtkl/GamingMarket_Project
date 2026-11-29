package com.example.ecomm.service;

import com.example.ecomm.dto.OrderDTOs.*;
import com.example.ecomm.exception.BusinessException;
import com.example.ecomm.exception.ResourceNotFoundException;
import com.example.ecomm.model.Coupon;
import com.example.ecomm.model.Order;
import com.example.ecomm.model.OrderItem;
import com.example.ecomm.model.Product;
import com.example.ecomm.model.User;
import com.example.ecomm.repository.CouponRepository;
import com.example.ecomm.repository.OrderRepository;
import com.example.ecomm.repository.ProductRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.security.SecureRandom;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Service
public class OrderService {

    public static final BigDecimal FREE_SHIPPING_THRESHOLD = new BigDecimal("2500.00");
    public static final BigDecimal STANDARD_SHIPPING_COST = new BigDecimal("79.90");
    private static final SecureRandom RANDOM = new SecureRandom();

    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final CouponRepository couponRepository;

    public OrderService(
            OrderRepository orderRepository,
            ProductRepository productRepository,
            CouponRepository couponRepository
    ) {
        this.orderRepository = orderRepository;
        this.productRepository = productRepository;
        this.couponRepository = couponRepository;
    }

    @Transactional(readOnly = true)
    public CouponValidationDTO validateCoupon(String code, BigDecimal subtotal) {
        if (code == null || code.isBlank()) {
            return new CouponValidationDTO(false, "", 0, BigDecimal.ZERO, BigDecimal.ZERO, "Coupon code is required.");
        }

        Coupon coupon = couponRepository.findByCodeIgnoreCaseAndActiveTrue(code.trim()).orElse(null);
        if (coupon == null) {
            return new CouponValidationDTO(false, code.trim().toUpperCase(), 0, BigDecimal.ZERO, BigDecimal.ZERO, "Invalid or expired coupon code.");
        }

        BigDecimal safeSubtotal = subtotal != null ? subtotal : BigDecimal.ZERO;
        if (safeSubtotal.compareTo(coupon.getMinOrderAmount()) < 0) {
            return new CouponValidationDTO(
                    false,
                    coupon.getCode(),
                    coupon.getDiscountPercent(),
                    BigDecimal.ZERO,
                    coupon.getMinOrderAmount(),
                    "Minimum order amount for this coupon is " + coupon.getMinOrderAmount() + " ₺."
            );
        }

        BigDecimal discount = safeSubtotal
                .multiply(BigDecimal.valueOf(coupon.getDiscountPercent()))
                .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);

        return new CouponValidationDTO(
                true,
                coupon.getCode(),
                coupon.getDiscountPercent(),
                discount,
                coupon.getMinOrderAmount(),
                "Coupon applied successfully!"
        );
    }

    @Transactional
    public OrderDTO createOrder(User user, CreateOrderRequest req) {
        Order order = new Order();
        order.setOrderNumber(generateOrderNumber());
        order.setUser(user);
        order.setFullName(req.fullName().trim());
        order.setEmail(req.email().trim().toLowerCase());
        order.setPhone(req.phone().trim());
        order.setCity(req.city().trim());
        order.setDistrict(req.district().trim());
        order.setAddressLine(req.addressLine().trim());
        order.setStatus("PAID");

        BigDecimal subtotal = BigDecimal.ZERO;

        for (OrderItemRequest itemReq : req.items()) {
            Product product = productRepository.findById(itemReq.productId())
                    .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + itemReq.productId()));

            int availableStock = product.getStock() != null ? product.getStock() : 0;
            if (availableStock < itemReq.quantity()) {
                throw new IllegalArgumentException(
                        "Insufficient stock for " + product.getName() + " (available: " + availableStock + ")."
                );
            }

            // Deduct stock atomically inside the transaction
            product.setStock(availableStock - itemReq.quantity());
            productRepository.save(product);

            BigDecimal unitPrice = product.getPrice() != null ? product.getPrice() : BigDecimal.ZERO;
            BigDecimal lineTotal = unitPrice.multiply(BigDecimal.valueOf(itemReq.quantity()));
            subtotal = subtotal.add(lineTotal);

            OrderItem orderItem = new OrderItem();
            orderItem.setProductId(product.getId());
            orderItem.setProductName(product.getName());
            orderItem.setProductImage(firstImage(product.getImageUrl()));
            orderItem.setUnitPrice(unitPrice);
            orderItem.setQuantity(itemReq.quantity());
            orderItem.setLineTotal(lineTotal);
            order.addItem(orderItem);
        }

        BigDecimal discountAmount = BigDecimal.ZERO;
        if (req.couponCode() != null && !req.couponCode().isBlank()) {
            CouponValidationDTO couponCheck = validateCoupon(req.couponCode(), subtotal);
            if (!couponCheck.valid()) {
                throw new IllegalArgumentException(couponCheck.message());
            }
            discountAmount = couponCheck.discountAmount();
            order.setCouponCode(couponCheck.code());
        }

        BigDecimal afterDiscount = subtotal.subtract(discountAmount).max(BigDecimal.ZERO);
        BigDecimal shippingCost = afterDiscount.compareTo(FREE_SHIPPING_THRESHOLD) >= 0
                ? BigDecimal.ZERO
                : STANDARD_SHIPPING_COST;

        BigDecimal totalAmount = afterDiscount.add(shippingCost);

        order.setSubtotal(subtotal);
        order.setDiscountAmount(discountAmount);
        order.setShippingCost(shippingCost);
        order.setTotalAmount(totalAmount);

        Order saved = orderRepository.save(order);
        return OrderDTO.fromEntity(saved);
    }

    @Transactional(readOnly = true)
    public List<OrderDTO> getMyOrders(User user) {
        return orderRepository.findByUserIdOrderByCreatedAtDesc(user.getId())
                .stream()
                .map(OrderDTO::fromEntity)
                .toList();
    }

    @Transactional(readOnly = true)
    public OrderDTO trackOrder(String orderNumber) {
        Order order = orderRepository.findByOrderNumberIgnoreCase(orderNumber.trim())
                .orElseThrow(() -> new ResourceNotFoundException("Order not found: " + orderNumber));
        return OrderDTO.forPublicTracking(order);
    }

    @Transactional
    public OrderDTO cancelOrder(User user, Long orderId, String reason) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found: " + orderId));

        if (order.getUser() == null || !order.getUser().getId().equals(user.getId())) {
            throw new BusinessException("ORDER_FORBIDDEN", "You do not have permission to cancel this order.", HttpStatus.FORBIDDEN);
        }

        String status = String.valueOf(order.getStatus()).toUpperCase();
        if ("CANCELLED".equals(status)) {
            throw new BusinessException("ORDER_ALREADY_CANCELLED", "This order is already cancelled.", HttpStatus.BAD_REQUEST);
        }

        if ("SHIPPED".equals(status) || "DELIVERED".equals(status)) {
            throw new BusinessException(
                    "ORDER_CANNOT_BE_CANCELLED_SHIPPED",
                    "Order cannot be cancelled after it has been shipped.",
                    HttpStatus.BAD_REQUEST
            );
        }

        // Restore product stock cleanly
        for (OrderItem item : order.getItems()) {
            productRepository.findById(item.getProductId()).ifPresent(product -> {
                int currentStock = product.getStock() != null ? product.getStock() : 0;
                product.setStock(currentStock + item.getQuantity());
                productRepository.save(product);
            });
        }

        order.setStatus("CANCELLED");
        order.setCancellationReason(reason.trim());
        order.setCancelledAt(LocalDateTime.now());
        return OrderDTO.fromEntity(orderRepository.save(order));
    }

    private String generateOrderNumber() {
        String datePart = LocalDate.now().format(DateTimeFormatter.BASIC_ISO_DATE);
        int randPart = 100000 + RANDOM.nextInt(900000);
        return "GM-" + datePart + "-" + randPart;
    }

    private String firstImage(String imageUrl) {
        if (imageUrl == null || imageUrl.isBlank()) return null;
        return imageUrl.split(",")[0].trim();
    }
}
