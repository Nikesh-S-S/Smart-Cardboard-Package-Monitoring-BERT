package com.leanncartons.service;

import com.leanncartons.model.RecentActivity;
import com.leanncartons.repository.RecentActivityRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class RecentActivityService {

    @Autowired
    private RecentActivityRepository recentActivityRepository;

    public List<RecentActivity> getRecentActivities() {
        return recentActivityRepository.findTop10ByOrderByTimestampDesc();
    }

    public RecentActivity addActivity(String activityType, String description, String details) {
        RecentActivity activity = new RecentActivity();
        activity.setActivityType(activityType);
        activity.setDescription(description);
        activity.setDetails(details);
        activity.setTimestamp(LocalDateTime.now());
        return recentActivityRepository.save(activity);
    }
} 