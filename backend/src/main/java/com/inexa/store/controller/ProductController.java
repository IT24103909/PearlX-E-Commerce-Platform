package com.inexa.store.controller;

import com.inexa.store.model.Product;
import com.inexa.store.service.ProductService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/products")
@RequiredArgsConstructor
public class ProductController {
    private final ProductService service;

    @GetMapping
    public List<Product> products(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String type,
            @RequestParam(required = false) String model) {
        return service.findPublished(category, type, model);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Product> get(@PathVariable String id) {
        try { return ResponseEntity.ok(service.get(id)); }
        catch (Exception e) { return ResponseEntity.notFound().build(); }
    }
}
