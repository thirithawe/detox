package com.aquabloom.detox.service.impl;

import com.aquabloom.detox.dto.ProductDto;
import com.aquabloom.detox.dto.ProductRequest;
import com.aquabloom.detox.entity.Category;
import com.aquabloom.detox.entity.Product;
import com.aquabloom.detox.exception.ResourceNotFoundException;
import com.aquabloom.detox.repository.CategoryRepository;
import com.aquabloom.detox.repository.ProductRepository;
import com.aquabloom.detox.service.ProductService;
import com.aquabloom.detox.util.DtoMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.util.List;

@Service
public class ProductServiceImpl implements ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;

    public ProductServiceImpl(ProductRepository productRepository, CategoryRepository categoryRepository) {
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
    }

    @Override
    public List<ProductDto> searchActiveProducts(String keyword, Integer categoryId) {
        String normalizedKeyword = StringUtils.hasText(keyword) ? keyword.trim() : null;
        return productRepository.searchActiveProducts(normalizedKeyword, categoryId)
                .stream()
                .map(DtoMapper::toProductDto)
                .toList();
    }

    @Override
    public ProductDto getActiveProductById(Integer id) {
        Product product = productRepository.findByIdWithCategory(id)
                .filter(p -> Boolean.TRUE.equals(p.getIsActive()))
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + id));
        return DtoMapper.toProductDto(product);
    }

    @Override
    public List<ProductDto> getAllProducts() {
        return productRepository.findAllWithCategory()
                .stream()
                .map(DtoMapper::toProductDto)
                .toList();
    }

    @Override
    @Transactional
    public ProductDto createProduct(ProductRequest request) {
        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + request.getCategoryId()));

        Product product = new Product();
        applyProductFields(product, category, request);
        return DtoMapper.toProductDto(productRepository.save(product));
    }

    @Override
    @Transactional
    public ProductDto updateProduct(Integer id, ProductRequest request) {
        Product product = productRepository.findByIdWithCategory(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + id));
        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + request.getCategoryId()));

        applyProductFields(product, category, request);
        return DtoMapper.toProductDto(productRepository.save(product));
    }

    @Override
    @Transactional
    public ProductDto toggleProductStatus(Integer id) {
        Product product = productRepository.findByIdWithCategory(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + id));
        product.setIsActive(!Boolean.TRUE.equals(product.getIsActive()));
        return DtoMapper.toProductDto(productRepository.save(product));
    }

    private void applyProductFields(Product product, Category category, ProductRequest request) {
        product.setCategory(category);
        product.setName(request.getName().trim());
        product.setDescription(request.getDescription());
        product.setPrice(request.getPrice());
        product.setStock(request.getStock());
        product.setImageUrl(request.getImageUrl());
        if (request.getIsActive() != null) {
            product.setIsActive(request.getIsActive());
        }
    }
}
