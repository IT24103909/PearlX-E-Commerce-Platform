package com.inexa.store.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "orders")
public class Order {
    @Id
    private String id;
    private String orderNumber;
    private String customerName;
    private String phone;
    private String email;
    private String address;
    private String city;
    private String postalCode;
    private String paymentMethod;
    private String status;
    private Double subtotal;
    private Double deliveryFee;
    private Double discount;
    private Double total;
    @Builder.Default
    private List<OrderItem> items = new ArrayList<>();
    @Builder.Default
    private Instant createdAt = Instant.now();
}
