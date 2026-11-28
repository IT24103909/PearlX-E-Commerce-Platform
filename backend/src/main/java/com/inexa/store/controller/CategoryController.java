package com.inexa.store.controller;

import com.inexa.store.model.Category;
import com.inexa.store.repository.CategoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/categories")
@RequiredArgsConstructor
public class CategoryController {
    private final CategoryRepository repository;

    @GetMapping
    public List<Category> categories() { return repository.findByActiveTrueOrderByDisplayOrderAsc(); }
}
