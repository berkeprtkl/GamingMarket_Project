package com.example.ecomm.service;

import com.example.ecomm.dto.PageResponse;
import com.example.ecomm.dto.ProductDTO;
import com.example.ecomm.exception.ResourceNotFoundException;
import com.example.ecomm.model.Product;
import com.example.ecomm.repository.ProductRepository;
import com.example.ecomm.repository.ProductSpecification;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
@Transactional(readOnly = true)
public class ProductService {

    private static final int MAX_PAGE_SIZE = 100;

    private final ProductRepository productRepository;

    public ProductService(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    public List<ProductDTO> getAll() {
        return productRepository.findAll()
                .stream()
                .map(ProductDTO::fromEntity)
                .toList();
    }

    public List<ProductDTO> getFeatured() {
        return productRepository.findByFeaturedTrue()
                .stream()
                .map(ProductDTO::fromEntity)
                .toList();
    }

    public ProductDTO getById(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + id));
        return ProductDTO.fromEntity(product);
    }

    public List<ProductDTO> getByCategory(String category, String subCategory) {
        List<Product> products = (subCategory == null || subCategory.isBlank())
                ? productRepository.findByCategoryIgnoreCase(category)
                : productRepository.findByCategoryIgnoreCaseAndSubCategoryIgnoreCase(category, subCategory);

        return products.stream()
                .map(ProductDTO::fromEntity)
                .toList();
    }

    public PageResponse<ProductDTO> searchProducts(
            String query,
            String category,
            String subCategory,
            String brand,
            BigDecimal minPrice,
            BigDecimal maxPrice,
            Boolean inStock,
            Boolean featured,
            int page,
            int size,
            String sort
    ) {
        int safePage = Math.max(0, page);
        int safeSize = Math.min(Math.max(1, size), MAX_PAGE_SIZE);
        Sort sortSpec = resolveSort(sort);
        Pageable pageable = PageRequest.of(safePage, safeSize, sortSpec);

        Specification<Product> spec = ProductSpecification.withFilters(
                query, category, subCategory, brand, minPrice, maxPrice, inStock, featured
        );

        Page<ProductDTO> dtoPage = productRepository.findAll(spec, pageable)
                .map(ProductDTO::fromEntity);

        return PageResponse.fromPage(dtoPage);
    }

    public List<String> getBrands() {
        return productRepository.findDistinctBrands();
    }

    public List<String> getCategories() {
        return productRepository.findDistinctCategories();
    }

    private Sort resolveSort(String sort) {
        if (sort == null || sort.isBlank()) {
            return Sort.by(Sort.Direction.DESC, "id");
        }
        return switch (sort.trim().toLowerCase()) {
            case "price_asc" -> Sort.by(Sort.Direction.ASC, "price");
            case "price_desc" -> Sort.by(Sort.Direction.DESC, "price");
            case "name_asc" -> Sort.by(Sort.Direction.ASC, "name");
            case "name_desc" -> Sort.by(Sort.Direction.DESC, "name");
            case "newest" -> Sort.by(Sort.Direction.DESC, "createdAt", "id");
            default -> Sort.by(Sort.Direction.DESC, "id");
        };
    }
}
