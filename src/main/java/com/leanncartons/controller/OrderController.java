package com.leanncartons.controller;

import com.leanncartons.dto.OrderRequest;
import com.leanncartons.model.*;
import com.leanncartons.service.OrderService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

import com.fasterxml.jackson.databind.ObjectMapper;

@RestController
@RequestMapping("/api/orders")
@CrossOrigin(origins = "*")
public class OrderController {

    @Autowired
    private OrderService orderService;

    @PostMapping
    public ResponseEntity<?> placeOrder(@RequestBody OrderRequest orderRequest) {
        try {
            orderService.saveOrder(orderRequest);
            return ResponseEntity.ok(Map.of("message", "Order placed successfully!"));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("message", "Invalid order request: " + e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(500).body(Map.of("message", "An error occurred while placing the order: " + e.getMessage()));
        }
    }

    @GetMapping("/history")
    public ResponseEntity<?> getOrderHistory(@RequestParam(required = false) Integer userId) {
        try {
            System.out.println("Fetching order history for user: " + userId);
            List<Order> orders = orderService.getAllOrders(userId);
            System.out.println("Found " + orders.size() + " orders");
            orders.forEach(order -> {
                System.out.println("Order ID: " + order.getId() + ", Status: " + order.getStatus());
                if (order.getItems() != null) {
                    System.out.println("Items count: " + order.getItems().size());
                }
            });
            return ResponseEntity.ok(orders);
        } catch (Exception e) {
            System.err.println("Error fetching order history: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.badRequest().body(Map.of("message", "Error fetching order history: " + e.getMessage()));
        }
    }

    @GetMapping("/active")
    public ResponseEntity<List<Order>> getActiveOrders(@RequestParam(required = false) Integer userId) {
        List<Order> activeOrders = orderService.getAllOrders(userId).stream()
            .filter(order -> !order.getStatus().equals("Delivered") && !order.getStatus().equals("Cancelled"))
            .toList();
        return ResponseEntity.ok(activeOrders);
    }

    @GetMapping("/{orderId}")
    public ResponseEntity<?> getOrderById(@PathVariable Integer orderId, @RequestParam(required = false) Integer userId) {
        try {
            Order order = orderService.getOrderById(orderId, userId);
            if (order == null) {
                return ResponseEntity.notFound().build();
            }
            return ResponseEntity.ok(order);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", "Error fetching order: " + e.getMessage()));
        }
    }

    @GetMapping("/tracking")
    public ResponseEntity<?> getOrderTracking(@RequestParam Integer orderId) {
        return ResponseEntity.ok(orderService.getOrderTracking(orderId));
    }

    @GetMapping("/test")
    public ResponseEntity<?> test() {
        return ResponseEntity.ok("Server is running");
    }

    @GetMapping("/products")
    public ResponseEntity<?> getProducts(@RequestParam(required = false) String category) {
        try {
            System.out.println("Fetching products...");
            List<Product> products;
            if (category != null && !category.isEmpty()) {
                System.out.println("Fetching products by category: " + category);
                products = orderService.getProductsByCategory(category);
            } else {
                System.out.println("Fetching all products");
                products = orderService.getAllProducts();
            }
            System.out.println("Found " + products.size() + " products");
            products.forEach(p -> System.out.println("Product: " + p.getName() + ", ID: " + p.getId()));
            
            // Return simple JSON
            return ResponseEntity.ok(products);
        } catch (Exception e) {
            System.err.println("Error fetching products: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.badRequest().body(Map.of("message", "Error fetching products: " + e.getMessage()));
        }
    }

    @GetMapping("/products/search")
    public ResponseEntity<?> searchProducts(@RequestParam String query) {
        try {
            List<Product> products = orderService.searchProducts(query);
            return ResponseEntity.ok(products);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", "Error searching products: " + e.getMessage()));
        }
    }

    @PutMapping("/{orderId}/status")
    public ResponseEntity<?> updateOrderStatus(
            @PathVariable Integer orderId,
            @RequestBody Map<String, String> statusUpdate) {
        try {
            String status = statusUpdate.get("status");
            String location = statusUpdate.get("location");
            String description = statusUpdate.get("description");

            orderService.updateOrderStatus(orderId, status, location, description);
            return ResponseEntity.ok(Map.of("message", "Order status updated successfully"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", "Error updating order status: " + e.getMessage()));
        }
    }

    @GetMapping("/{orderNumber}/status")
    public ResponseEntity<?> getOrderStatus(@PathVariable String orderNumber) {
        try {
            Order order = orderService.getOrderByNumber(orderNumber);
            if (order != null) {
                return ResponseEntity.ok(Map.of(
                    "status", order.getStatus(),
                    "orderNumber", order.getOrderNumber()
                ));
            }
            return ResponseEntity.status(404).body(Map.of(
                "message", "Order not found"
            ));
        } catch (Exception e) {
            return ResponseEntity.status(500).body(Map.of(
                "message", "Error retrieving order status: " + e.getMessage()
            ));
        }
    }

    @PostMapping("/test-order")
    public ResponseEntity<?> createTestOrder(@RequestParam(defaultValue = "Processing") String status) {
        try {
            Order order = orderService.createTestOrder(status);
            return ResponseEntity.ok(Map.of(
                "message", "Test order created successfully",
                "orderNumber", order.getOrderNumber(),
                "status", order.getStatus()
            ));
        } catch (Exception e) {
            return ResponseEntity.status(500).body(Map.of(
                "message", "Error creating test order: " + e.getMessage()
            ));
        }
    }

    @PostMapping("/test-orders")
    public ResponseEntity<?> createTestOrders() {
        try {
            orderService.createMultipleTestOrders();
            return ResponseEntity.ok(Map.of(
                "message", "Test orders created successfully",
                "orderNumbers", List.of("123456", "654321", "987654")
            ));
        } catch (Exception e) {
            return ResponseEntity.status(500).body(Map.of(
                "message", "Error creating test orders: " + e.getMessage()
            ));
        }
    }
}