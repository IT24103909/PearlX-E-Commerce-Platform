package com.inexa.store.service;

import com.inexa.store.model.Product;
import com.inexa.store.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ProductService {
    private final ProductRepository repository;

    public List<Product> findPublished(String category, String type, String model) {
        if (category != null && type != null) {
            return repository.findByCategoryIgnoreCaseAndProductTypeIgnoreCaseAndStatusIgnoreCase(category, type, "PUBLISHED");
        }
        if (category != null) {
            return repository.findByCategoryIgnoreCaseAndStatusIgnoreCase(category, "PUBLISHED");
        }
        if (model != null) {
            return repository.findByCompatibleModelsContainingIgnoreCaseAndStatusIgnoreCase(model, "PUBLISHED");
        }
        return repository.findByStatusIgnoreCase("PUBLISHED");
    }

    public List<Product> all() { return repository.findAll(); }
    public Product get(String id) { return repository.findById(id).orElseThrow(); }
    public Product save(Product product) { return repository.save(product); }
    public void delete(String id) { repository.deleteById(id); }
}
