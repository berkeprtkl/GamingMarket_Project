package com.example.ecomm.service;

import com.example.ecomm.dto.ReviewDTOs.*;
import com.example.ecomm.exception.ResourceNotFoundException;
import com.example.ecomm.model.Product;
import com.example.ecomm.model.Review;
import com.example.ecomm.model.User;
import com.example.ecomm.repository.ProductRepository;
import com.example.ecomm.repository.ReviewRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final ProductRepository productRepository;

    public ReviewService(ReviewRepository reviewRepository, ProductRepository productRepository) {
        this.reviewRepository = reviewRepository;
        this.productRepository = productRepository;
    }

    @Transactional(readOnly = true)
    public ProductReviewsResponse getProductReviews(Long productId) {
        List<ReviewDTO> list = reviewRepository.findByProductIdOrderByCreatedAtDesc(productId)
                .stream()
                .map(ReviewDTO::fromEntity)
                .toList();

        double avg = list.isEmpty()
                ? 0.0
                : Math.round(list.stream().mapToInt(ReviewDTO::rating).average().orElse(0.0) * 10.0) / 10.0;

        return new ProductReviewsResponse(avg, list.size(), list);
    }

    @Transactional
    public ReviewDTO addReview(User user, Long productId, CreateReviewRequest req) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + productId));

        Review review = new Review();
        review.setUser(user);
        review.setProduct(product);
        review.setRating(req.rating());
        review.setComment(req.comment().trim());

        Review saved = reviewRepository.save(review);
        return ReviewDTO.fromEntity(saved);
    }

    @Transactional
    public void deleteReview(User user, Long reviewId) {
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new ResourceNotFoundException("Review not found with id: " + reviewId));

        boolean isOwner = review.getUser().getId().equals(user.getId());
        boolean isAdmin = "ADMIN".equalsIgnoreCase(user.getRole());

        if (!isOwner && !isAdmin) {
            throw new IllegalArgumentException("You do not have permission to delete this review.");
        }

        reviewRepository.delete(review);
    }
}
