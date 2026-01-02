package com.leanncartons.repository;

import com.leanncartons.model.Product;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ProductRepository extends JpaRepository<Product, Long> {
    // Find products by category
    List<Product> findByCategory(String category);

    // Find products by name containing a query (case-insensitive)
    List<Product> findByNameContainingIgnoreCase(String query);

    // Find products by description containing a query (case-insensitive)
    List<Product> findByDescriptionContainingIgnoreCase(String query);
}