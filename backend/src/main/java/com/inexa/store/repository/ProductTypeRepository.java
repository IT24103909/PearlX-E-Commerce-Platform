package com.inexa.store.repository;

import com.inexa.store.model.ProductType;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;

public interface ProductTypeRepository extends MongoRepository<ProductType, String> {
    List<ProductType> findByCategoryIgnoreCaseAndActiveTrueOrderByDisplayOrderAsc(String category);
}
