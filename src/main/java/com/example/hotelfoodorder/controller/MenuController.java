package com.example.hotelfoodorder.controller;

import com.example.hotelfoodorder.model.MenuItem;
import com.example.hotelfoodorder.repository.MenuItemRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/menu")
@CrossOrigin(origins = "*") // Allow requests from any host during dev
public class MenuController {

    @Autowired
    private MenuItemRepository menuItemRepository;

    // Get all menu items
    @GetMapping
    public List<MenuItem> getAllMenuItems(@RequestParam(required = false) String category, 
                                           @RequestParam(required = false) Boolean available) {
        if (category != null && available != null) {
            return menuItemRepository.findByCategory(category).stream()
                    .filter(item -> item.isAvailable() == available)
                    .toList();
        } else if (category != null) {
            return menuItemRepository.findByCategory(category);
        } else if (available != null) {
            return menuItemRepository.findByAvailable(available);
        }
        return menuItemRepository.findAll();
    }

    // Get a specific menu item
    @GetMapping("/{id}")
    public ResponseEntity<MenuItem> getMenuItemById(@PathVariable String id) {
        Optional<MenuItem> item = menuItemRepository.findById(id);
        return item.map(ResponseEntity::ok)
                   .orElseGet(() -> ResponseEntity.notFound().build());
    }

    // Add a new menu item
    @PostMapping
    public ResponseEntity<MenuItem> createMenuItem(@Valid @RequestBody MenuItem menuItem) {
        MenuItem savedItem = menuItemRepository.save(menuItem);
        return new ResponseEntity<>(savedItem, HttpStatus.CREATED);
    }

    // Update a menu item
    @PutMapping("/{id}")
    public ResponseEntity<MenuItem> updateMenuItem(@PathVariable String id, @Valid @RequestBody MenuItem menuItemDetails) {
        return menuItemRepository.findById(id).map(item -> {
            item.setName(menuItemDetails.getName());
            item.setDescription(menuItemDetails.getDescription());
            item.setPrice(menuItemDetails.getPrice());
            item.setCategory(menuItemDetails.getCategory());
            item.setImageUrl(menuItemDetails.getImageUrl());
            item.setAvailable(menuItemDetails.isAvailable());
            MenuItem updatedItem = menuItemRepository.save(item);
            return ResponseEntity.ok(updatedItem);
        }).orElseGet(() -> ResponseEntity.notFound().build());
    }

    // Toggle availability of a menu item (Quick action)
    @PatchMapping("/{id}/availability")
    public ResponseEntity<MenuItem> toggleAvailability(@PathVariable String id, @RequestParam boolean available) {
        return menuItemRepository.findById(id).map(item -> {
            item.setAvailable(available);
            MenuItem updatedItem = menuItemRepository.save(item);
            return ResponseEntity.ok(updatedItem);
        }).orElseGet(() -> ResponseEntity.notFound().build());
    }

    // Delete a menu item
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteMenuItem(@PathVariable String id) {
        if (menuItemRepository.existsById(id)) {
            menuItemRepository.deleteById(id);
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.notFound().build();
    }
}
