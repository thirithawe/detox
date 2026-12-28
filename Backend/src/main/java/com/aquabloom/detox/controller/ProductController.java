package com.aquabloom.detox.controller;

import com.aquabloom.detox.dto.ApiResponse;
import com.aquabloom.detox.dto.ProductDto;
import com.aquabloom.detox.dto.ProductRequest;
import com.aquabloom.detox.service.ProductService;
import com.aquabloom.detox.service.SettingService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@RestController
public class ProductController {

    private final ProductService productService;
    private final SettingService settingService;

    public ProductController(ProductService productService, SettingService settingService) {
        this.productService = productService;
        this.settingService = settingService;
    }

    @GetMapping("/api/products")
    public ResponseEntity<ApiResponse<List<ProductDto>>> searchActiveProducts(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) Integer categoryId) {
        return ResponseEntity.ok(ApiResponse.ok(productService.searchActiveProducts(keyword, categoryId)));
    }

    @GetMapping("/api/products/{id}")
    public ResponseEntity<ApiResponse<ProductDto>> getProductDetail(@PathVariable Integer id) {
        return ResponseEntity.ok(ApiResponse.ok(productService.getActiveProductById(id)));
    }

    @GetMapping("/api/admin/products")
    public ResponseEntity<ApiResponse<List<ProductDto>>> getAllProducts() {
        return ResponseEntity.ok(ApiResponse.ok(productService.getAllProducts()));
    }

    @PostMapping("/api/admin/products/upload-image")
    public ResponseEntity<ApiResponse<Map<String, String>>> uploadProductImage(
            @RequestParam("file") MultipartFile file) {
        String url = settingService.storeProductImage(file);
        return ResponseEntity.ok(ApiResponse.ok("Product image uploaded.", Map.of("url", url)));
    }

    @PostMapping("/api/admin/products")
    public ResponseEntity<ApiResponse<ProductDto>> createProduct(@Valid @RequestBody ProductRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Product created successfully.", productService.createProduct(request)));
    }

    @PutMapping("/api/admin/products/{id}")
    public ResponseEntity<ApiResponse<ProductDto>> updateProduct(
            @PathVariable Integer id,
            @Valid @RequestBody ProductRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Product updated successfully.", productService.updateProduct(id, request)));
    }

    @PatchMapping("/api/admin/products/{id}/toggle")
    public ResponseEntity<ApiResponse<ProductDto>> toggleProductStatus(@PathVariable Integer id) {
        return ResponseEntity.ok(ApiResponse.ok("Product status updated.", productService.toggleProductStatus(id)));
    }
}
