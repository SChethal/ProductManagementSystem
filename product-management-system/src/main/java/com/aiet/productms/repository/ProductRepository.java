package com.aiet.productms.repository;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import com.aiet.productms.entity.Product;

/** Persistence layer. */
public interface ProductRepository extends JpaRepository<Product, Integer> {

    List<Product> findByPriceGreaterThanEqual(BigDecimal minPrice);

    List<Product> findByCategoryIgnoreCase(String category);

    // The query is written explicitly so that the Pageable decides how many rows (N)
    // are returned. A name starting with "findTop" can otherwise be read as a fixed limit.
    @Query("SELECT p FROM Product p ORDER BY p.quantity DESC")
    List<Product> findTopNByOrderByQuantityDesc(Pageable pageable);
}
