package com.example.hotelfoodorder.repository;

import com.example.hotelfoodorder.model.Order;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface OrderRepository extends MongoRepository<Order, String> {
    List<Order> findByStatus(String status);
    List<Order> findAllByOrderByOrderTimeDesc();
}
