package com.aquabloom.detox.service;

import com.aquabloom.detox.dto.CategoryDto;
import com.aquabloom.detox.dto.CategoryRequest;

import java.util.List;

public interface CategoryService {
    List<CategoryDto> getActiveCategories();
    List<CategoryDto> getAllCategories();
    CategoryDto createCategory(CategoryRequest request);
    CategoryDto updateCategory(Integer id, CategoryRequest request);
    CategoryDto toggleCategoryStatus(Integer id);
}
