package com.inexa.store.controller;

import com.inexa.store.model.ProductType;
import com.inexa.store.repository.ProductTypeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/admin/product-types")
@RequiredArgsConstructor
public class AdminProductTypeController {
    private final ProductTypeRepository repository;

    @GetMapping public List<ProductType> all() { return repository.findAll(); }
    @PostMapping public ProductType create(@RequestBody ProductType t) { return repository.save(t); }
    @PutMapping("/{id}") public ProductType update(@PathVariable String id, @RequestBody ProductType t) { t.setId(id); return repository.save(t); }
    @DeleteMapping("/{id}") public void delete(@PathVariable String id) { repository.deleteById(id); }
}
