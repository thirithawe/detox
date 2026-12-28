package com.aquabloom.detox.controller;

import com.aquabloom.detox.dto.ApiResponse;
import com.aquabloom.detox.dto.CategoryDto;
import com.aquabloom.detox.dto.CategoryRequest;
import com.aquabloom.detox.service.CategoryService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
public class CategoryController {

    private final CategoryService categoryService;

    public CategoryController(CategoryService categoryService) {
        this.categoryService = categoryService;
    }

    @GetMapping("/api/categories")
    public ResponseEntity<ApiResponse<List<CategoryDto>>> getActiveCategories() {
        return ResponseEntity.ok(ApiResponse.ok(categoryService.getActiveCategories()));
    }

    @GetMapping("/api/admin/categories")
    public ResponseEntity<ApiResponse<List<CategoryDto>>> getAllCategories() {
        return ResponseEntity.ok(ApiResponse.ok(categoryService.getAllCategories()));
    }

    @PostMapping("/api/admin/categories")
    public ResponseEntity<ApiResponse<CategoryDto>> createCategory(@Valid @RequestBody CategoryRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Category created successfully.", categoryService.createCategory(request)));
    }

    @PutMapping("/api/admin/categories/{id}")
    public ResponseEntity<ApiResponse<CategoryDto>> updateCategory(
            @PathVariable Integer id,
            @Valid @RequestBody CategoryRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Category updated successfully.", categoryService.updateCategory(id, request)));
    }

    @PatchMapping("/api/admin/categories/{id}/toggle")
    public ResponseEntity<ApiResponse<CategoryDto>> toggleCategoryStatus(@PathVariable Integer id) {
        return ResponseEntity.ok(ApiResponse.ok("Category status updated.", categoryService.toggleCategoryStatus(id)));
    }
}
