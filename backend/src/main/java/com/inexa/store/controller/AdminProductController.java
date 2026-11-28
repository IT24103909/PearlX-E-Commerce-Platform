package com.inexa.store.controller;

import com.inexa.store.model.Product;
import com.inexa.store.service.ProductService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/products")
@RequiredArgsConstructor
public class AdminProductController {
    private final ProductService service;

    @GetMapping
    public List<Product> all() { return service.all(); }

    @PostMapping
    public Product create(@RequestBody Product product) { return service.save(product); }

    @PutMapping("/{id}")
    public Product update(@PathVariable String id, @RequestBody Product product) {
        product.setId(id);
        return service.save(product);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable String id) { service.delete(id); }
}
