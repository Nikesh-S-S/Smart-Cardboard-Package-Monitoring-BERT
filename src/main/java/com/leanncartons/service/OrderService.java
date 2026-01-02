package com.leanncartons.service;

import com.leanncartons.dto.OrderRequest;
import com.leanncartons.dto.OrderItemRequest;
import com.leanncartons.model.Order;
import com.leanncartons.model.OrderItem;
import com.leanncartons.model.OrderTracking;
import com.leanncartons.model.Product;
import com.leanncartons.model.User;
import com.leanncartons.repository.OrderItemRepository;
import com.leanncartons.repository.OrderRepository;
import com.leanncartons.repository.OrderTrackingRepository;
import com.leanncartons.repository.ProductRepository;
import com.leanncartons.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class OrderService {
    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private OrderItemRepository orderItemRepository;

    @Autowired
    private OrderTrackingRepository orderTrackingRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private UserRepository userRepository;

    @Transactional
    public Order createOrder(User user, List<OrderItem> items) {
        // Create new order
        Order order = new Order();
        order.setUser(user);
        order.setOrderDate(LocalDateTime.now());
        order.setStatus("Pending");
        order.setEstimatedDeliveryDate(LocalDateTime.now().plusDays(5));

        // Calculate total amount
        double totalAmount = items.stream()
            .mapToDouble(item -> item.getPrice() * item.getQuantity())
            .sum();
        order.setTotalAmount(totalAmount);

        // Save order and get the saved instance
        final Order savedOrder = orderRepository.save(order);

        // Set order reference in items and save them
        items.forEach(item -> {
            item.setOrder(savedOrder);
            orderItemRepository.save(item);
        });

        // Create initial tracking entry
        OrderTracking tracking = new OrderTracking();
        tracking.setOrder(savedOrder);
        tracking.setStatus("Order Placed");
        tracking.setLocation("System");
        tracking.setUpdateTime(LocalDateTime.now());
        tracking.setDescription("Order has been placed successfully");
        orderTrackingRepository.save(tracking);

        return savedOrder;
    }

    public List<Order> getUserOrders(User user) {
        return orderRepository.findByUserOrderByOrderDateDesc(user);
    }

    public List<OrderTracking> getOrderTracking(Integer orderId) {
        Order order = orderRepository.findById(orderId.longValue()).orElse(null);
        if (order == null) {
            return null;
        }
        return orderTrackingRepository.findByOrderOrderByUpdateTimeDesc(order);
    }

    @Transactional
    public void updateOrderStatus(Integer orderId, String status, String location, String description) {
        Order order = orderRepository.findById(orderId.longValue()).orElse(null);
        if (order != null) {
            order.setStatus(status);
            orderRepository.save(order);

            OrderTracking tracking = new OrderTracking();
            tracking.setOrder(order);
            tracking.setStatus(status);
            tracking.setLocation(location);
            tracking.setUpdateTime(LocalDateTime.now());
            tracking.setDescription(description);
            orderTrackingRepository.save(tracking);
        }
    }

    @Transactional
    public void saveOrder(OrderRequest orderRequest) {
        // Validate order request
        if (orderRequest == null || orderRequest.getItems() == null || orderRequest.getItems().isEmpty()) {
            throw new IllegalArgumentException("Invalid order request: Order items cannot be empty.");
        }

        // Save order details
        Order order = new Order();

        // Attach user to order (for history/active orders filtering)
        if (orderRequest.getUserId() != null) {
            userRepository.findById(orderRequest.getUserId())
                .ifPresent(order::setUser);
        }

        // Map basic order details
        order.setAddress(orderRequest.getAddress());
        order.setState(orderRequest.getState());
        order.setPincode(orderRequest.getPincode());
        order.setTotal(orderRequest.getTotal());
        order.setTotalAmount(orderRequest.getTotal());
        order.setStatus("Pending");
        order.setOrderDate(LocalDateTime.now());

        // Optionally set a simple order number
        order.setOrderNumber("ORD-" + System.currentTimeMillis());

        orderRepository.save(order);

        // Save order items
        for (OrderItemRequest itemRequest : orderRequest.getItems()) {
            OrderItem orderItem = new OrderItem();
            orderItem.setOrder(order);

            // Validate product exists
            if (itemRequest.getProductId() == null) {
                throw new IllegalArgumentException("Product ID is required for all order items.");
            }

            Product product = productRepository.findById(itemRequest.getProductId())
                .orElseThrow(() -> new IllegalArgumentException(
                    "Product with ID " + itemRequest.getProductId() + " not found. " +
                    "Please ensure all products exist in the database before placing an order."
                ));

            orderItem.setProduct(product);
            orderItem.setQuantity(itemRequest.getQuantity());
            // Map price information
            orderItem.setPricePerUnit(itemRequest.getPricePerUnit());
            orderItem.setPrice(itemRequest.getPricePerUnit() * itemRequest.getQuantity());

            orderItemRepository.save(orderItem);
        }

        // Save initial tracking status
        OrderTracking tracking = new OrderTracking();
        tracking.setOrder(order);
        tracking.setStatus("Order Placed");
        tracking.setUpdateTime(LocalDateTime.now());
        tracking.setDescription("Order has been placed successfully");
        orderTrackingRepository.save(tracking);
    }

    public List<Order> getAllOrders(Integer userId) {
        if (userId == null) {
            return orderRepository.findAll();
        }

        return userRepository.findById(userId.longValue())
            .map(orderRepository::findByUserOrderByOrderDateDesc)
            .orElseGet(List::of);
    }

    public List<Product> getProductsByCategory(String category) {
        return productRepository.findByCategory(category);
    }

    public List<Product> getAllProducts() {
        return productRepository.findAll();
    }

    public List<Product> searchProducts(String query) {
        // First search by name, then by description and merge results (simple example)
        List<Product> byName = productRepository.findByNameContainingIgnoreCase(query);
        List<Product> byDescription = productRepository.findByDescriptionContainingIgnoreCase(query);

        byDescription.stream()
            .filter(p -> !byName.contains(p))
            .forEach(byName::add);

        return byName;
    }

    public Order getOrderById(Integer orderId, Integer userId) {
        return orderRepository.findById(orderId.longValue()).orElse(null);
    }

    public Order getOrderByNumber(String orderNumber) {
        return orderRepository.findByOrderNumber(orderNumber).orElse(null);
    }

    public Order createTestOrder(String status) {
        Order order = new Order();
        order.setStatus(status);
        order.setOrderDate(LocalDateTime.now());
        order.setOrderNumber("TEST-" + System.currentTimeMillis());
        return orderRepository.save(order);
    }

    public void createMultipleTestOrders() {
        createTestOrder("Processing");
        createTestOrder("Shipped");
        createTestOrder("Delivered");
    }
}
