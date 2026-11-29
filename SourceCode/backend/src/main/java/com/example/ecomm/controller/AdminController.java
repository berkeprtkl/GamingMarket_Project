package com.example.ecomm.controller;

import com.example.ecomm.dto.AdminDTOs.*;
import com.example.ecomm.dto.OrderDTOs.OrderDTO;
import com.example.ecomm.dto.ProductDTO;
import com.example.ecomm.dto.SupportTicketDTOs.SupportTicketDTO;
import com.example.ecomm.service.AdminService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@Tag(name = "Admin Dashboard", description = "Admin-only analytics, product CRUD, order & support management")
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    @GetMapping("/stats")
    @Operation(summary = "Get store dashboard KPI statistics")
    public DashboardStatsDTO getStats() {
        return adminService.getStats();
    }

    @PostMapping("/products")
    @Operation(summary = "Create a new product")
    public ResponseEntity<ProductDTO> createProduct(@Valid @RequestBody UpsertProductRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(adminService.createProduct(request));
    }

    @PutMapping("/products/{id}")
    @Operation(summary = "Update an existing product and stock")
    public ProductDTO updateProduct(
            @PathVariable Long id,
            @Valid @RequestBody UpsertProductRequest request
    ) {
        return adminService.updateProduct(id, request);
    }

    @DeleteMapping("/products/{id}")
    @Operation(summary = "Delete a product by ID")
    public ResponseEntity<Void> deleteProduct(@PathVariable Long id) {
        adminService.deleteProduct(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/orders")
    @Operation(summary = "List all customer orders")
    public List<OrderDTO> getAllOrders() {
        return adminService.getAllOrders();
    }

    @PatchMapping("/orders/{id}/status")
    @Operation(summary = "Update an order's fulfillment status")
    public OrderDTO updateOrderStatus(
            @PathVariable Long id,
            @Valid @RequestBody UpdateStatusRequest request
    ) {
        return adminService.updateOrderStatus(id, request.status());
    }

    @GetMapping("/tickets")
    @Operation(summary = "List all customer support tickets")
    public List<SupportTicketDTO> getAllTickets() {
        return adminService.getAllTickets();
    }

    @PatchMapping("/tickets/{id}/status")
    @Operation(summary = "Update a support ticket's status")
    public SupportTicketDTO updateTicketStatus(
            @PathVariable Long id,
            @Valid @RequestBody UpdateStatusRequest request
    ) {
        return adminService.updateTicketStatus(id, request.status());
    }
}
