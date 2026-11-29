package com.example.ecomm.service;

import com.example.ecomm.dto.AdminDTOs.*;
import com.example.ecomm.dto.OrderDTOs.OrderDTO;
import com.example.ecomm.dto.ProductDTO;
import com.example.ecomm.dto.SupportTicketDTOs.SupportTicketDTO;
import com.example.ecomm.exception.ResourceNotFoundException;
import com.example.ecomm.model.Order;
import com.example.ecomm.model.Product;
import com.example.ecomm.model.SupportTicket;
import com.example.ecomm.repository.OrderRepository;
import com.example.ecomm.repository.ProductRepository;
import com.example.ecomm.repository.SupportTicketRepository;
import com.example.ecomm.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Set;

@Service
public class AdminService {

    private static final Set<String> VALID_ORDER_STATUSES = Set.of(
            "PAID", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED"
    );
    private static final Set<String> VALID_TICKET_STATUSES = Set.of(
            "OPEN", "IN_PROGRESS", "RESOLVED"
    );

    private final ProductRepository productRepository;
    private final OrderRepository orderRepository;
    private final UserRepository userRepository;
    private final SupportTicketRepository supportTicketRepository;

    public AdminService(
            ProductRepository productRepository,
            OrderRepository orderRepository,
            UserRepository userRepository,
            SupportTicketRepository supportTicketRepository
    ) {
        this.productRepository = productRepository;
        this.orderRepository = orderRepository;
        this.userRepository = userRepository;
        this.supportTicketRepository = supportTicketRepository;
    }

    @Transactional(readOnly = true)
    public DashboardStatsDTO getStats() {
        List<Product> products = productRepository.findAll();
        long totalProducts = products.size();
        long lowStockProducts = products.stream()
                .filter(p -> p.getStock() == null || p.getStock() <= 5)
                .count();

        List<Order> orders = orderRepository.findAll();
        long totalOrders = orders.size();
        BigDecimal totalRevenue = orders.stream()
                .filter(o -> !"CANCELLED".equalsIgnoreCase(o.getStatus()))
                .map(Order::getTotalAmount)
                .filter(v -> v != null)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        long totalUsers = userRepository.count();
        long openTickets = supportTicketRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .filter(t -> !"RESOLVED".equalsIgnoreCase(t.getStatus()))
                .count();

        return new DashboardStatsDTO(
                totalProducts,
                lowStockProducts,
                totalOrders,
                totalRevenue,
                totalUsers,
                openTickets
        );
    }

    @Transactional
    public ProductDTO createProduct(UpsertProductRequest req) {
        Product p = new Product();
        applyProductFields(p, req);
        p.setCreatedAt(LocalDateTime.now());
        return ProductDTO.fromEntity(productRepository.save(p));
    }

    @Transactional
    public ProductDTO updateProduct(Long id, UpsertProductRequest req) {
        Product p = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + id));
        applyProductFields(p, req);
        return ProductDTO.fromEntity(productRepository.save(p));
    }

    @Transactional
    public void deleteProduct(Long id) {
        if (!productRepository.existsById(id)) {
            throw new ResourceNotFoundException("Product not found with id: " + id);
        }
        productRepository.deleteById(id);
    }

    @Transactional(readOnly = true)
    public List<OrderDTO> getAllOrders() {
        return orderRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(OrderDTO::fromEntity)
                .toList();
    }

    @Transactional
    public OrderDTO updateOrderStatus(Long orderId, String status) {
        String normalized = status.trim().toUpperCase();
        if (!VALID_ORDER_STATUSES.contains(normalized)) {
            throw new IllegalArgumentException("Invalid order status: " + status);
        }
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with id: " + orderId));
        order.setStatus(normalized);
        return OrderDTO.fromEntity(orderRepository.save(order));
    }

    @Transactional(readOnly = true)
    public List<SupportTicketDTO> getAllTickets() {
        return supportTicketRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(SupportTicketDTO::fromEntity)
                .toList();
    }

    @Transactional
    public SupportTicketDTO updateTicketStatus(Long ticketId, String status) {
        String normalized = status.trim().toUpperCase();
        if (!VALID_TICKET_STATUSES.contains(normalized)) {
            throw new IllegalArgumentException("Invalid ticket status: " + status);
        }
        SupportTicket ticket = supportTicketRepository.findById(ticketId)
                .orElseThrow(() -> new ResourceNotFoundException("Ticket not found with id: " + ticketId));
        ticket.setStatus(normalized);
        return SupportTicketDTO.fromEntity(supportTicketRepository.save(ticket));
    }

    private void applyProductFields(Product p, UpsertProductRequest req) {
        p.setName(req.name().trim());
        p.setShortDescription(req.shortDescription() != null ? req.shortDescription().trim() : "");
        p.setPrice(req.price());
        p.setImageUrl(req.imageUrl() != null ? req.imageUrl().trim() : "");
        p.setCategory(req.category().trim().toLowerCase());
        p.setSubCategory(req.subCategory() != null ? req.subCategory().trim().toLowerCase() : null);
        p.setDetails(req.details() != null ? req.details().trim() : "");
        p.setTechnicalDetails(req.technicalDetails() != null ? req.technicalDetails().trim() : "");
        p.setBrand(req.brand() != null ? req.brand().trim() : "");
        p.setStock(req.stock());
        p.setFeatured(Boolean.TRUE.equals(req.featured()));
    }
}
