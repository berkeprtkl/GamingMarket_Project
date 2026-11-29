package com.example.ecomm.service;

import com.example.ecomm.dto.ProductDTO;
import com.example.ecomm.exception.ResourceNotFoundException;
import com.example.ecomm.model.Product;
import com.example.ecomm.model.User;
import com.example.ecomm.model.WishlistItem;
import com.example.ecomm.repository.ProductRepository;
import com.example.ecomm.repository.WishlistRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class WishlistService {

    private final WishlistRepository wishlistRepository;
    private final ProductRepository productRepository;

    public WishlistService(WishlistRepository wishlistRepository, ProductRepository productRepository) {
        this.wishlistRepository = wishlistRepository;
        this.productRepository = productRepository;
    }

    @Transactional(readOnly = true)
    public List<ProductDTO> getUserWishlist(User user) {
        return wishlistRepository.findByUserIdOrderByCreatedAtDesc(user.getId())
                .stream()
                .map(item -> ProductDTO.fromEntity(item.getProduct()))
                .toList();
    }

    @Transactional
    public List<ProductDTO> addToWishlist(User user, Long productId) {
        if (!wishlistRepository.existsByUserIdAndProductId(user.getId(), productId)) {
            Product product = productRepository.findById(productId)
                    .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + productId));
            wishlistRepository.save(new WishlistItem(user, product));
        }
        return getUserWishlist(user);
    }

    @Transactional
    public List<ProductDTO> removeFromWishlist(User user, Long productId) {
        wishlistRepository.deleteByUserIdAndProductId(user.getId(), productId);
        return getUserWishlist(user);
    }
}
