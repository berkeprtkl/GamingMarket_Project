package com.example.ecomm.dto;

import com.example.ecomm.model.Product;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record ProductDTO(
        Long id,
        String name,
        String shortDescription,
        BigDecimal price,
        String imageUrl,
        String category,
        String subCategory,
        String details,
        String technicalDetails,
        String brand,
        Integer stock,
        Boolean featured,
        LocalDateTime createdAt
) {
    public static ProductDTO fromEntity(Product p) {
        return new ProductDTO(
                p.getId(),
                p.getName(),
                p.getShortDescription(),
                p.getPrice(),
                p.getImageUrl(),
                p.getCategory(),
                p.getSubCategory(),
                p.getDetails(),
                p.getTechnicalDetails(),
                p.getBrand(),
                p.getStock(),
                p.getFeatured(),
                p.getCreatedAt()
        );
    }
}
