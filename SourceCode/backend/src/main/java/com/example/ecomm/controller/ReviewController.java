package com.example.ecomm.controller;

import com.example.ecomm.dto.ReviewDTOs.*;
import com.example.ecomm.model.User;
import com.example.ecomm.service.ReviewService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@Tag(name = "Reviews", description = "Product ratings and reviews endpoints")
public class ReviewController {

    private final ReviewService reviewService;

    public ReviewController(ReviewService reviewService) {
        this.reviewService = reviewService;
    }

    @GetMapping("/api/products/{productId}/reviews")
    @Operation(summary = "Get all reviews and average rating for a product")
    public ProductReviewsResponse getReviews(@PathVariable Long productId) {
        return reviewService.getProductReviews(productId);
    }

    @PostMapping("/api/products/{productId}/reviews")
    @Operation(summary = "Submit a new review for a product")
    public ResponseEntity<ReviewDTO> createReview(
            @AuthenticationPrincipal User user,
            @PathVariable Long productId,
            @Valid @RequestBody CreateReviewRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(reviewService.addReview(user, productId, request));
    }

    @DeleteMapping("/api/reviews/{reviewId}")
    @Operation(summary = "Delete a review (owner or admin)")
    public ResponseEntity<Void> deleteReview(
            @AuthenticationPrincipal User user,
            @PathVariable Long reviewId
    ) {
        reviewService.deleteReview(user, reviewId);
        return ResponseEntity.noContent().build();
    }
}
