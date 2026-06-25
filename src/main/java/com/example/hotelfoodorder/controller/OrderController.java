package com.example.hotelfoodorder.controller;

import com.example.hotelfoodorder.model.Order;
import com.example.hotelfoodorder.repository.OrderRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/orders")
@CrossOrigin(origins = "*") // Allow requests from any host during dev
public class OrderController {

    @Autowired
    private OrderRepository orderRepository;

    // Get all orders sorted by time descending (Staff view)
    @GetMapping
    public List<Order> getAllOrders(@RequestParam(required = false) String status) {
        if (status != null) {
            return orderRepository.findByStatus(status);
        }
        return orderRepository.findAllByOrderByOrderTimeDesc();
    }

    // Get order by ID
    @GetMapping("/{id}")
    public ResponseEntity<Order> getOrderById(@PathVariable String id) {
        Optional<Order> order = orderRepository.findById(id);
        return order.map(ResponseEntity::ok)
                    .orElseGet(() -> ResponseEntity.notFound().build());
    }

    // Create/Place an order
    @PostMapping
    public ResponseEntity<Order> placeOrder(@Valid @RequestBody Order order) {
        order.setStatus("PENDING");
        order.setOrderTime(LocalDateTime.now());
        
        // Recalculate price in backend to prevent tampering
        double calculatedTotal = order.getItems().stream()
                .mapToDouble(item -> item.getPrice() * item.getQuantity())
                .sum();
        // Allow tiny delta for float rounding
        order.setTotalPrice(Math.round(calculatedTotal * 100.0) / 100.0);

        Order savedOrder = orderRepository.save(order);
        return new ResponseEntity<>(savedOrder, HttpStatus.CREATED);
    }

    // Update order status (Staff action)
    @PutMapping("/{id}/status")
    public ResponseEntity<Order> updateOrderStatus(@PathVariable String id, @RequestParam String status) {
        String upperStatus = status.toUpperCase();
        if (!upperStatus.equals("PENDING") && !upperStatus.equals("PREPARING") && 
            !upperStatus.equals("COMPLETED") && !upperStatus.equals("CANCELLED")) {
            return ResponseEntity.badRequest().build();
        }

        return orderRepository.findById(id).map(order -> {
            order.setStatus(upperStatus);
            Order updatedOrder = orderRepository.save(order);
            return ResponseEntity.ok(updatedOrder);
        }).orElseGet(() -> ResponseEntity.notFound().build());
    }
}
