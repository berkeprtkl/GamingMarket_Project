package com.example.ecomm.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;

public final class AdminDTOs {

    private AdminDTOs() {}

    public record DashboardStatsDTO(
            long totalProducts,
            long lowStockProducts,
            long totalOrders,
            BigDecimal totalRevenue,
            long totalUsers,
            long openTickets
    ) {}

    public record UpsertProductRequest(
            @NotBlank String name,
            String shortDescription,
            @NotNull @DecimalMin("0.00") BigDecimal price,
            String imageUrl,
            @NotBlank String category,
            String subCategory,
            String details,
            String technicalDetails,
            String brand,
            @NotNull @Min(0) Integer stock,
            Boolean featured
    ) {}

    public record UpdateStatusRequest(
            @NotBlank String status
    ) {}
}
