package com.example.ecomm.dto;

import com.example.ecomm.model.Review;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDateTime;
import java.util.List;

public final class ReviewDTOs {

    private ReviewDTOs() {}

    public record CreateReviewRequest(
            @NotNull(message = "Rating is required")
            @Min(value = 1, message = "Rating must be between 1 and 5")
            @Max(value = 5, message = "Rating must be between 1 and 5")
            Integer rating,

            @NotBlank(message = "Comment is required")
            @Size(min = 3, max = 1500, message = "Comment must be between 3 and 1500 characters")
            String comment
    ) {}

    public record ReviewDTO(
            Long id,
            Long userId,
            String userName,
            Integer rating,
            String comment,
            LocalDateTime createdAt
    ) {
        public static ReviewDTO fromEntity(Review r) {
            return new ReviewDTO(
                    r.getId(),
                    r.getUser().getId(),
                    r.getUser().getFullName(),
                    r.getRating(),
                    r.getComment(),
                    r.getCreatedAt()
            );
        }
    }

    public record ProductReviewsResponse(
            double averageRating,
            int totalReviews,
            List<ReviewDTO> reviews
    ) {}
}
