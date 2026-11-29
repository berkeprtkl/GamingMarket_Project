package com.example.ecomm.controller;

import com.example.ecomm.dto.PageResponse;
import com.example.ecomm.dto.ProductDTO;
import com.example.ecomm.service.ProductService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/products")
@Tag(name = "Products", description = "Product catalog, search, and filtering endpoints")
public class ProductController {

    private final ProductService productService;

    public ProductController(ProductService productService) {
        this.productService = productService;
    }

    @GetMapping
    @Operation(summary = "Get all products")
    public List<ProductDTO> getAll() {
        return productService.getAll();
    }

    @GetMapping("/search")
    @Operation(summary = "Search and filter products with pagination and sorting")
    public PageResponse<ProductDTO> search(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String sub,
            @RequestParam(required = false) String brand,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(required = false) Boolean inStock,
            @RequestParam(required = false) Boolean featured,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "newest") String sort
    ) {
        return productService.searchProducts(
                q, category, sub, brand, minPrice, maxPrice, inStock, featured, page, size, sort
        );
    }

    @GetMapping("/featured")
    @Operation(summary = "Get featured products")
    public List<ProductDTO> getFeatured() {
        return productService.getFeatured();
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get product by ID")
    public ProductDTO getById(@PathVariable Long id) {
        return productService.getById(id);
    }

    @GetMapping("/category/{category}")
    @Operation(summary = "Get products by category and optional subcategory")
    public List<ProductDTO> getByCategory(
            @PathVariable String category,
            @RequestParam(required = false) String sub
    ) {
        return productService.getByCategory(category, sub);
    }

    @GetMapping("/brands")
    @Operation(summary = "Get distinct product brands")
    public List<String> getBrands() {
        return productService.getBrands();
    }

    @GetMapping("/categories")
    @Operation(summary = "Get distinct product categories")
    public List<String> getCategories() {
        return productService.getCategories();
    }
}
