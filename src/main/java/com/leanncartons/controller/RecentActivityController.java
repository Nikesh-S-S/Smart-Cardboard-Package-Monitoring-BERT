package com.leanncartons.controller;

import com.leanncartons.model.RecentActivity;
import com.leanncartons.service.RecentActivityService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/activities")
@CrossOrigin(origins = "*")
public class RecentActivityController {

    @Autowired
    private RecentActivityService recentActivityService;

    @GetMapping("/recent")
    public ResponseEntity<?> getRecentActivities() {
        try {
            List<RecentActivity> activities = recentActivityService.getRecentActivities();
            return ResponseEntity.ok(activities);
        } catch (Exception e) {
            return ResponseEntity.status(500).body(Map.of(
                "message", "Error fetching recent activities: " + e.getMessage()
            ));
        }
    }
} 