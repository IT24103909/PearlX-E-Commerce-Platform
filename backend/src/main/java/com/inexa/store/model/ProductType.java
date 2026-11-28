package com.inexa.store.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "product_types")
public class ProductType {
    @Id
    private String id;
    private String category;
    private String name;
    private String description;
    private String icon;
    @Builder.Default
    private boolean active = true;
    @Builder.Default
    private Integer displayOrder = 0;
}
