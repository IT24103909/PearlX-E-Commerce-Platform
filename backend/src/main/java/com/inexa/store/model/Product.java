package com.inexa.store.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "products")
public class Product {
    @Id
    private String id;
    private String name;
    private String slug;
    private String category;
    private String subcategory;
    private String brand;
    private String description;
    private Double price;
    private Double discountPrice;
    @Builder.Default
    private Integer stock = 0;
    @Builder.Default
    private List<String> images = new ArrayList<>();
    private String productType;
    @Builder.Default
    private List<String> compatibleModels = new ArrayList<>();
    @Builder.Default
    private List<String> colors = new ArrayList<>();
    @Builder.Default
    private Map<String, String> specifications = Map.of();
    @Builder.Default
    private List<String> tags = new ArrayList<>();
    private String sku;
    private String warranty;
    @Builder.Default
    private boolean featured = false;
    @Builder.Default
    private boolean bestSeller = false;
    @Builder.Default
    private boolean newArrival = false;
    @Builder.Default
    private String status = "PUBLISHED";
    @Builder.Default
    private Double rating = 0.0;
    @Builder.Default
    private Integer reviewCount = 0;
}
