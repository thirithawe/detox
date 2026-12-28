package com.aquabloom.detox.service;

import com.aquabloom.detox.dto.ProductDto;
import com.aquabloom.detox.dto.ProductRequest;

import java.util.List;

public interface ProductService {
    List<ProductDto> searchActiveProducts(String keyword, Integer categoryId);
    ProductDto getActiveProductById(Integer id);
    List<ProductDto> getAllProducts();
    ProductDto createProduct(ProductRequest request);
    ProductDto updateProduct(Integer id, ProductRequest request);
    ProductDto toggleProductStatus(Integer id);
}
