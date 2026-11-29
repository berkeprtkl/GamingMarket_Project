package com.example.ecomm.repository;

import com.example.ecomm.model.Product;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.Specification;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

public final class ProductSpecification {

    private ProductSpecification() {}

    public static Specification<Product> withFilters(
            String query,
            String category,
            String subCategory,
            String brand,
            BigDecimal minPrice,
            BigDecimal maxPrice,
            Boolean inStock,
            Boolean featured
    ) {
        return (root, cq, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            if (query != null && !query.isBlank()) {
                String pattern = "%" + query.trim().toLowerCase() + "%";
                Predicate byName = cb.like(cb.lower(cb.coalesce(root.get("name"), "")), pattern);
                Predicate byShortDesc = cb.like(cb.lower(cb.coalesce(root.get("shortDescription"), "")), pattern);
                Predicate byBrand = cb.like(cb.lower(cb.coalesce(root.get("brand"), "")), pattern);
                Predicate byCategory = cb.like(cb.lower(cb.coalesce(root.get("category"), "")), pattern);
                predicates.add(cb.or(byName, byShortDesc, byBrand, byCategory));
            }

            if (category != null && !category.isBlank()) {
                predicates.add(cb.equal(cb.lower(root.get("category")), category.trim().toLowerCase()));
            }

            if (subCategory != null && !subCategory.isBlank()) {
                predicates.add(cb.equal(cb.lower(root.get("subCategory")), subCategory.trim().toLowerCase()));
            }

            if (brand != null && !brand.isBlank()) {
                predicates.add(cb.equal(cb.lower(root.get("brand")), brand.trim().toLowerCase()));
            }

            if (minPrice != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("price"), minPrice));
            }

            if (maxPrice != null) {
                predicates.add(cb.lessThanOrEqualTo(root.get("price"), maxPrice));
            }

            if (Boolean.TRUE.equals(inStock)) {
                predicates.add(cb.greaterThan(root.get("stock"), 0));
            }

            if (featured != null) {
                predicates.add(cb.equal(root.get("featured"), featured));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }
}
