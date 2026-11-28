package com.inexa.store.controller;

import com.inexa.store.model.ProductType;
import com.inexa.store.repository.ProductTypeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/product-types")
@RequiredArgsConstructor
public class ProductTypeController {
    private final ProductTypeRepository repository;

    @GetMapping
    public List<ProductType> types(@RequestParam String category) {
        return repository.findByCategoryIgnoreCaseAndActiveTrueOrderByDisplayOrderAsc(category);
    }
}
