package com.inexa.store.repository;

import com.inexa.store.model.Product;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;

public interface ProductRepository extends MongoRepository<Product, String> {
    List<Product> findByStatusIgnoreCase(String status);
    List<Product> findByCategoryIgnoreCaseAndStatusIgnoreCase(String category, String status);
    List<Product> findByCategoryIgnoreCaseAndProductTypeIgnoreCaseAndStatusIgnoreCase(String category, String productType, String status);
    List<Product> findByCompatibleModelsContainingIgnoreCaseAndStatusIgnoreCase(String model, String status);
}
