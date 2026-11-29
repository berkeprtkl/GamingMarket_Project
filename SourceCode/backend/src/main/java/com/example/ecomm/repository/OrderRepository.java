package com.example.ecomm.repository;

import com.example.ecomm.model.Order;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface OrderRepository extends JpaRepository<Order, Long> {
    List<Order> findByUserIdOrderByCreatedAtDesc(Long userId);
    Optional<Order> findByOrderNumberIgnoreCase(String orderNumber);
    List<Order> findAllByOrderByCreatedAtDesc();
}
