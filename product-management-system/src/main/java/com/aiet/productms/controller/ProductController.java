package com.aiet.productms.controller;

import java.math.BigDecimal;
import java.net.URI;
import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.aiet.productms.dto.ProductDTO;
import com.aiet.productms.service.ProductService;

import jakarta.validation.Valid;

/** Presentation layer: REST endpoints. */
@RestController
@RequestMapping("/api/v1/products")
public class ProductController {

    private final ProductService service;

    public ProductController(ProductService service) {
        this.service = service;
    }

    @PostMapping
    public ResponseEntity<ProductDTO> addProduct(@Valid @RequestBody ProductDTO dto) {
        ProductDTO saved = service.addProduct(dto);
        URI location = URI.create("/api/v1/products/" + saved.getProductId());
        return ResponseEntity.created(location).body(saved);           // 201
    }

    @GetMapping
    public List<ProductDTO> getAllProducts() {
        return service.getAllProducts();                              // 200
    }

    @GetMapping("/{productId}")
    public ProductDTO getProductById(@PathVariable("productId") Integer productId) {
        return service.getProductById(productId);
    }

    @PutMapping("/{productId}")
    public ProductDTO updateProduct(@PathVariable("productId") Integer productId,
                                    @Valid @RequestBody ProductDTO dto) {
        return service.updateProduct(productId, dto);
    }

    @DeleteMapping("/{productId}")
    public ResponseEntity<Void> deleteProduct(@PathVariable("productId") Integer productId) {
        service.deleteProduct(productId);
        return ResponseEntity.noContent().build();                    // 204
    }

    @GetMapping("/reports/price")
    public List<ProductDTO> byPrice(@RequestParam("minPrice") BigDecimal minPrice) {
        return service.getByMinPrice(minPrice);
    }

    @GetMapping("/reports/category")
    public List<ProductDTO> byCategory(@RequestParam("category") String category) {
        return service.getByCategory(category);
    }

    @GetMapping("/reports/top-stock")
    public List<ProductDTO> topStock(@RequestParam("limit") int limit) {
        return service.getTopStock(limit);
    }
}
