package com.aiet.productms.service;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.aiet.productms.dto.ProductDTO;
import com.aiet.productms.entity.Product;
import com.aiet.productms.exception.BadRequestException;
import com.aiet.productms.exception.ResourceNotFoundException;
import com.aiet.productms.repository.ProductRepository;

@Service
@Transactional
public class ProductServiceImpl implements ProductService {

    private final ProductRepository repository;
    private final int lowStockThreshold;

    public ProductServiceImpl(ProductRepository repository,
                              @Value("${app.low-stock-threshold:10}") int lowStockThreshold) {
        this.repository = repository;
        this.lowStockThreshold = lowStockThreshold;
    }

    @Override
    public ProductDTO addProduct(ProductDTO dto) {
        Product product = new Product();
        copyToEntity(dto, product);
        return toDto(repository.save(product));
    }

    @Override
    @Transactional(readOnly = true)
    public List<ProductDTO> getAllProducts() {
        return toDtoList(repository.findAll());
    }

    @Override
    @Transactional(readOnly = true)
    public ProductDTO getProductById(Integer productId) {
        return toDto(findProduct(productId));
    }

    @Override
    public ProductDTO updateProduct(Integer productId, ProductDTO dto) {
        Product product = findProduct(productId);
        copyToEntity(dto, product);
        return toDto(repository.save(product));
    }

    @Override
    public void deleteProduct(Integer productId) {
        repository.delete(findProduct(productId));
    }

    @Override
    @Transactional(readOnly = true)
    public List<ProductDTO> getByMinPrice(BigDecimal minPrice) {
        if (minPrice.signum() < 0) {
            throw new BadRequestException("minPrice cannot be negative");
        }
        return toDtoList(repository.findByPriceGreaterThanEqual(minPrice));
    }

    @Override
    @Transactional(readOnly = true)
    public List<ProductDTO> getByCategory(String category) {
        if (category.isBlank()) {
            throw new BadRequestException("category cannot be blank");
        }
        return toDtoList(repository.findByCategoryIgnoreCase(category.trim()));
    }

    @Override
    @Transactional(readOnly = true)
    public List<ProductDTO> getTopStock(int limit) {
        if (limit < 1 || limit > 100) {
            throw new BadRequestException("limit must be between 1 and 100");
        }
        return toDtoList(repository.findTopNByOrderByQuantityDesc(PageRequest.of(0, limit)));
    }

    private Product findProduct(Integer productId) {
        return repository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id " + productId));
    }

    private void copyToEntity(ProductDTO dto, Product product) {
        validate(dto);
        // The id and lowStock values sent by a client are deliberately ignored.
        product.setProductName(dto.getProductName().trim());
        product.setCategory(dto.getCategory().trim());
        product.setPrice(dto.getPrice());
        product.setQuantity(dto.getQuantity());
    }

    /** Business rules, enforced even if the service is called without the controller. */
    private void validate(ProductDTO dto) {
        if (dto.getPrice() == null || dto.getPrice().signum() <= 0) {
            throw new BadRequestException("Price must be greater than 0");
        }
        if (dto.getQuantity() == null || dto.getQuantity() < 0) {
            throw new BadRequestException("Quantity cannot be negative");
        }
    }

    private ProductDTO toDto(Product product) {
        ProductDTO dto = new ProductDTO();
        dto.setProductId(product.getProductId());
        dto.setProductName(product.getProductName());
        dto.setCategory(product.getCategory());
        dto.setPrice(product.getPrice());
        dto.setQuantity(product.getQuantity());
        dto.setLowStock(product.getQuantity() < lowStockThreshold);
        return dto;
    }

    private List<ProductDTO> toDtoList(List<Product> products) {
        return products.stream().map(this::toDto).toList();
    }
}
