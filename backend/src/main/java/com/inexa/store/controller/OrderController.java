package com.inexa.store.controller;

import com.inexa.store.model.Order;
import com.inexa.store.model.OrderItem;
import com.inexa.store.model.Product;
import com.inexa.store.repository.OrderRepository;
import com.inexa.store.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.UUID;

@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
public class OrderController {
    private final OrderRepository orders;
    private final ProductRepository products;

    @PostMapping
    public ResponseEntity<?> place(@RequestBody Order order) {
        if (order.getItems() == null || order.getItems().isEmpty()) return ResponseEntity.badRequest().body("Cart is empty");
        double subtotal = 0;
        for (OrderItem item : order.getItems()) {
            Product p = products.findById(item.getProductId()).orElse(null);
            if (p == null || p.getStock() < item.getQuantity()) return ResponseEntity.badRequest().body("Product unavailable: " + item.getProductName());
            item.setUnitPrice(p.getDiscountPrice() != null ? p.getDiscountPrice() : p.getPrice());
            subtotal += item.getUnitPrice() * item.getQuantity();
        }
        for (OrderItem item : order.getItems()) {
            Product p = products.findById(item.getProductId()).orElseThrow();
            p.setStock(p.getStock() - item.getQuantity());
            products.save(p);
        }
        order.setSubtotal(subtotal);
        if (order.getDeliveryFee() == null) order.setDeliveryFee(350.0);
        if (order.getDiscount() == null) order.setDiscount(0.0);
        order.setTotal(subtotal + order.getDeliveryFee() - order.getDiscount());
        order.setStatus("PENDING");
        order.setCreatedAt(Instant.now());
        order.setOrderNumber("INX-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        return ResponseEntity.ok(orders.save(order));
    }

    @GetMapping("/{orderNumber}")
    public ResponseEntity<Order> track(@PathVariable String orderNumber) {
        return orders.findByOrderNumber(orderNumber).map(ResponseEntity::ok).orElseGet(() -> ResponseEntity.notFound().build());
    }
}
