package com.example.ecomm.controller;

import com.example.ecomm.dto.ProductDTO;
import com.example.ecomm.model.User;
import com.example.ecomm.service.WishlistService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/wishlist")
@Tag(name = "Wishlist", description = "User favorites / wishlist endpoints")
public class WishlistController {

    private final WishlistService wishlistService;

    public WishlistController(WishlistService wishlistService) {
        this.wishlistService = wishlistService;
    }

    @GetMapping
    @Operation(summary = "Get current user's wishlist products")
    public List<ProductDTO> getWishlist(@AuthenticationPrincipal User user) {
        return wishlistService.getUserWishlist(user);
    }

    @PostMapping("/{productId}")
    @Operation(summary = "Add a product to wishlist")
    public List<ProductDTO> add(
            @AuthenticationPrincipal User user,
            @PathVariable Long productId
    ) {
        return wishlistService.addToWishlist(user, productId);
    }

    @DeleteMapping("/{productId}")
    @Operation(summary = "Remove a product from wishlist")
    public List<ProductDTO> remove(
            @AuthenticationPrincipal User user,
            @PathVariable Long productId
    ) {
        return wishlistService.removeFromWishlist(user, productId);
    }
}
