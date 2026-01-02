package com.leanncartons.controller;

import com.leanncartons.model.Admin;
import com.leanncartons.model.User;
import com.leanncartons.model.Order;
import com.leanncartons.model.Product;
import com.leanncartons.model.OrderTracking;
import com.leanncartons.dto.DashboardStatsDTO;
import com.leanncartons.dto.ActivityDTO;
import com.leanncartons.repository.AdminRepository;
import com.leanncartons.repository.UserRepository;
import com.leanncartons.repository.OrderRepository;
import com.leanncartons.repository.ProductRepository;
import com.leanncartons.repository.OrderTrackingRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.ArrayList;
import java.util.Optional;
import java.util.Map;
import java.util.HashMap;
import java.util.Arrays;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "*")
public class AdminController {

    @Autowired
    private AdminRepository adminRepository;
    
    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private OrderRepository orderRepository;
    
    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private OrderTrackingRepository orderTrackingRepository;
    
    // Admin Login Endpoint
    @PostMapping("/login")
    public ResponseEntity<?> loginAdmin(@RequestBody Admin loginRequest) {
        Optional<Admin> adminOpt = adminRepository.findByUsername(loginRequest.getUsername());
        if (adminOpt.isPresent()) {
            Admin admin = adminOpt.get();
            if (admin.getPassword().equals(loginRequest.getPassword())) {
                return ResponseEntity.ok(admin);
            } else {
                return ResponseEntity.status(401).body("Incorrect password.");
            }
        }
        return ResponseEntity.status(404).body("Admin not found.");
    }

    // Dashboard Statistics
    @GetMapping("/dashboard/stats")
    public ResponseEntity<DashboardStatsDTO> getDashboardStats() {
        DashboardStatsDTO stats = new DashboardStatsDTO();
        stats.setTotalUsers(userRepository.count());
        stats.setTotalOrders(orderRepository.count());
        stats.setTotalProducts(productRepository.count());
        stats.setPendingOrders(orderRepository.countByStatus("pending"));
        return ResponseEntity.ok(stats);
    }

    // Recent Activity
    @GetMapping("/dashboard/recent-activity")
    public ResponseEntity<List<ActivityDTO>> getRecentActivity() {
        List<ActivityDTO> activities = new ArrayList<>();
        
        // Add recent orders
        orderRepository.findTop5ByOrderByOrderDateDesc().forEach(order -> {
            ActivityDTO activity = new ActivityDTO();
            activity.setType("order");
            activity.setDescription("New order #" + order.getId() + " placed by " + order.getUser().getName());
            activity.setTimestamp(order.getOrderDate());
            activities.add(activity);
        });
        
        // Add recent users
        userRepository.findTop5ByOrderByCreatedAtDesc().forEach(user -> {
            ActivityDTO activity = new ActivityDTO();
            activity.setType("user");
            activity.setDescription("New user registered: " + user.getName());
            activity.setTimestamp(user.getCreatedAt());
            activities.add(activity);
        });
        
        return ResponseEntity.ok(activities);
    }

    // Users Management
    @GetMapping("/users")
    public ResponseEntity<List<Map<String, Object>>> getAllUsers() {
        List<User> users = userRepository.findAll();
        List<Map<String, Object>> usersWithOrderCounts = new ArrayList<>();
        
        for (User user : users) {
            Map<String, Object> userMap = new HashMap<>();
            userMap.put("id", user.getId());
            userMap.put("name", user.getName());
            userMap.put("email", user.getEmail());
            userMap.put("createdAt", user.getCreatedAt());
            userMap.put("isActive", user.isActive());
            
            // Get total orders count
            long totalOrders = orderRepository.countByUser(user);
            userMap.put("totalOrders", totalOrders);
            
            // Get active orders count (orders not delivered or cancelled)
            long activeOrders = orderRepository.countByUserAndStatusNotInAndStatusNotIn(
                user, 
                Arrays.asList("delivered"), 
                Arrays.asList("cancelled")
            );
            userMap.put("activeOrders", activeOrders);
            
            usersWithOrderCounts.add(userMap);
        }
        
        return ResponseEntity.ok(usersWithOrderCounts);
    }

    // Orders Management
    @GetMapping("/orders")
    public ResponseEntity<List<Order>> getOrders(@RequestParam(required = false) String status) {
        if (status == null || status.equals("all")) {
            return ResponseEntity.ok(orderRepository.findAll());
        }
        return ResponseEntity.ok(orderRepository.findByStatus(status));
    }

    @PutMapping("/orders/{orderId}/status")
    public ResponseEntity<?> updateOrderStatus(
            @PathVariable Long orderId,
            @RequestBody Map<String, String> statusUpdate) {
        try {
            String status = statusUpdate.get("status");
            if (status == null || status.isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of("message", "Status is required"));
            }

            Optional<Order> orderOpt = orderRepository.findById(orderId);
            if (orderOpt.isEmpty()) {
                return ResponseEntity.notFound().build();
            }

            Order order = orderOpt.get();
            order.setStatus(status);
            orderRepository.save(order);

            // Create tracking entry
            OrderTracking tracking = new OrderTracking();
            tracking.setOrder(order);
            tracking.setStatus(status);
            tracking.setLocation("System");
            tracking.setUpdateTime(LocalDateTime.now());
            tracking.setDescription("Order status updated to " + status);
            orderTrackingRepository.save(tracking);

            return ResponseEntity.ok(Map.of("message", "Order status updated successfully"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", "Error updating order status: " + e.getMessage()));
        }
    }

    @PutMapping("/orders/{orderId}/cancel")
    public ResponseEntity<Void> cancelOrder(@PathVariable Long orderId) {
        Optional<Order> orderOpt = orderRepository.findById(orderId);
        if (orderOpt.isPresent()) {
            Order order = orderOpt.get();
            order.setStatus("cancelled");
            orderRepository.save(order);
            return ResponseEntity.ok().build();
        }
        return ResponseEntity.notFound().build();
    }

    // Products Management
    @GetMapping("/products")
    public ResponseEntity<List<Product>> getAllProducts() {
        return ResponseEntity.ok(productRepository.findAll());
    }

    @PostMapping("/products")
    public ResponseEntity<Product> addProduct(@RequestBody Product product) {
        return ResponseEntity.ok(productRepository.save(product));
    }

    @PutMapping("/products/{productId}/stock")
    public ResponseEntity<Void> updateStock(
            @PathVariable Long productId,
            @RequestBody Integer stock) {
        Optional<Product> productOpt = productRepository.findById(productId);
        if (productOpt.isPresent()) {
            Product product = productOpt.get();
            product.setStock(stock);
            productRepository.save(product);
            return ResponseEntity.ok().build();
        }
        return ResponseEntity.notFound().build();
    }
}
