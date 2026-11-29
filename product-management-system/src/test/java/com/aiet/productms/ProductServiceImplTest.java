package com.aiet.productms;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import java.math.BigDecimal;
import java.util.Optional;

import org.junit.jupiter.api.Test;

import com.aiet.productms.dto.ProductDTO;
import com.aiet.productms.entity.Product;
import com.aiet.productms.exception.BadRequestException;
import com.aiet.productms.exception.ResourceNotFoundException;
import com.aiet.productms.repository.ProductRepository;
import com.aiet.productms.service.ProductServiceImpl;

/** Unit tests: they do not need MySQL. */
class ProductServiceImplTest {

    private final ProductRepository repository = mock(ProductRepository.class);
    private final ProductServiceImpl service = new ProductServiceImpl(repository, 10);

    @Test
    void marksLowStockProducts() {
        Product product = new Product(1, "Mouse", "Electronics", new BigDecimal("499.00"), 3);
        when(repository.findById(1)).thenReturn(Optional.of(product));

        assertTrue(service.getProductById(1).isLowStock());
    }

    @Test
    void throwsWhenProductIsMissing() {
        when(repository.findById(99)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> service.getProductById(99));
    }

    @Test
    void rejectsZeroPrice() {
        ProductDTO dto = new ProductDTO();
        dto.setProductName("Mouse");
        dto.setCategory("Electronics");
        dto.setPrice(BigDecimal.ZERO);
        dto.setQuantity(1);

        assertThrows(BadRequestException.class, () -> service.addProduct(dto));
    }

    @Test
    void rejectsInvalidTopStockLimit() {
        assertThrows(BadRequestException.class, () -> service.getTopStock(0));
    }
}
