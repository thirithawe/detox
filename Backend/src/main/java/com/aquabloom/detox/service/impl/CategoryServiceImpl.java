package com.aquabloom.detox.service.impl;

import com.aquabloom.detox.dto.CategoryDto;
import com.aquabloom.detox.dto.CategoryRequest;
import com.aquabloom.detox.entity.Category;
import com.aquabloom.detox.exception.BadRequestException;
import com.aquabloom.detox.exception.ResourceNotFoundException;
import com.aquabloom.detox.repository.CategoryRepository;
import com.aquabloom.detox.service.CategoryService;
import com.aquabloom.detox.util.DtoMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class CategoryServiceImpl implements CategoryService {

    private final CategoryRepository categoryRepository;

    public CategoryServiceImpl(CategoryRepository categoryRepository) {
        this.categoryRepository = categoryRepository;
    }

    @Override
    public List<CategoryDto> getActiveCategories() {
        return categoryRepository.findByIsActiveTrueOrderByNameAsc()
                .stream()
                .map(DtoMapper::toCategoryDto)
                .toList();
    }

    @Override
    public List<CategoryDto> getAllCategories() {
        return categoryRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(DtoMapper::toCategoryDto)
                .toList();
    }

    @Override
    @Transactional
    public CategoryDto createCategory(CategoryRequest request) {
        String name = request.getName().trim();
        if (categoryRepository.existsByNameIgnoreCase(name)) {
            throw new BadRequestException("Category name already exists: " + name);
        }

        Category category = new Category();
        category.setName(name);
        category.setDescription(request.getDescription());
        category.setIsActive(request.getIsActive() != null ? request.getIsActive() : true);
        return DtoMapper.toCategoryDto(categoryRepository.save(category));
    }

    @Override
    @Transactional
    public CategoryDto updateCategory(Integer id, CategoryRequest request) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + id));

        String newName = request.getName().trim();
        categoryRepository.findByNameIgnoreCase(newName)
                .filter(existing -> !existing.getId().equals(id))
                .ifPresent(existing -> {
                    throw new BadRequestException("Category name already exists: " + newName);
                });

        category.setName(newName);
        category.setDescription(request.getDescription());
        if (request.getIsActive() != null) {
            category.setIsActive(request.getIsActive());
        }
        return DtoMapper.toCategoryDto(categoryRepository.save(category));
    }

    @Override
    @Transactional
    public CategoryDto toggleCategoryStatus(Integer id) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + id));
        category.setIsActive(!Boolean.TRUE.equals(category.getIsActive()));
        return DtoMapper.toCategoryDto(categoryRepository.save(category));
    }
}
