package com.leanncartons.repository;

import com.leanncartons.model.Order;
import com.leanncartons.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface OrderRepository extends JpaRepository<Order, Long> {
    List<Order> findByUserOrderByOrderDateDesc(User user);
    List<Order> findByStatus(String status);
    List<Order> findTop5ByOrderByOrderDateDesc();
    long countByStatus(String status);
    long countByUser(User user);
    long countByUserAndStatusNotInAndStatusNotIn(User user, List<String> excludeStatus1, List<String> excludeStatus2);
    Optional<Order> findByOrderNumber(String orderNumber);
}