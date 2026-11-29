package com.aiet.productms.service;

import java.math.BigDecimal;
import java.util.List;

import com.aiet.productms.dto.ProductDTO;

/** Business logic layer (contract). */
public interface ProductService {

    ProductDTO addProduct(ProductDTO dto);

    List<ProductDTO> getAllProducts();

    ProductDTO getProductById(Integer productId);

    ProductDTO updateProduct(Integer productId, ProductDTO dto);

    void deleteProduct(Integer productId);

    List<ProductDTO> getByMinPrice(BigDecimal minPrice);

    List<ProductDTO> getByCategory(String category);

    List<ProductDTO> getTopStock(int limit);
}
