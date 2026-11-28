package com.inexa.store.controller;

import com.inexa.store.model.Category;
import com.inexa.store.repository.CategoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/admin/categories")
@RequiredArgsConstructor
public class AdminCategoryController {
    private final CategoryRepository repository;

    @GetMapping public List<Category> all() { return repository.findAll(); }
    @PostMapping public Category create(@RequestBody Category c) { return repository.save(c); }
    @PutMapping("/{id}") public Category update(@PathVariable String id, @RequestBody Category c) { c.setId(id); return repository.save(c); }
    @DeleteMapping("/{id}") public void delete(@PathVariable String id) { repository.deleteById(id); }
}
