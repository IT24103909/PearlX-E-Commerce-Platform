package com.inexa.store.controller;

import com.inexa.store.model.Order;
import com.inexa.store.repository.OrderRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/admin/orders")
@RequiredArgsConstructor
public class AdminOrderController {
    private final OrderRepository repository;
    @GetMapping public List<Order> all() { return repository.findAll(); }
    @PutMapping("/{id}/status")
    public Order status(@PathVariable String id, @RequestParam String value) {
        Order o = repository.findById(id).orElseThrow();
        o.setStatus(value);
        return repository.save(o);
    }
}
