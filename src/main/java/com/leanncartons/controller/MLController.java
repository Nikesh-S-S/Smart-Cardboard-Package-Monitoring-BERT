package com.leanncartons.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;

import java.util.Map;

@RestController
@RequestMapping("/api/ml")
@CrossOrigin(origins = "*")
public class MLController {

    private static final String ML_SERVICE_URL = "http://localhost:5001";
    private final RestTemplate restTemplate;

    @Autowired
    public MLController(RestTemplate restTemplate) {
        this.restTemplate = restTemplate;
    }

    // Product Recommendations
    @PostMapping("/recommendations/hybrid")
    public ResponseEntity<?> getHybridRecommendations(@RequestBody Map<String, Object> request) {
        return callMLService("/api/recommendations/hybrid", request);
    }

    @PostMapping("/recommendations/item-based")
    public ResponseEntity<?> getItemBasedRecommendations(@RequestBody Map<String, Object> request) {
        return callMLService("/api/recommendations/item-based", request);
    }

    @PostMapping("/recommendations/user-based")
    public ResponseEntity<?> getUserBasedRecommendations(@RequestBody Map<String, Object> request) {
        return callMLService("/api/recommendations/user-based", request);
    }

    // Price Prediction
    @PostMapping("/predict/price")
    public ResponseEntity<?> predictPrice(@RequestBody Map<String, Object> request) {
        return callMLService("/api/predict/price", request);
    }

    // Demand Forecasting
    @PostMapping("/forecast/demand")
    public ResponseEntity<?> forecastDemand(@RequestBody Map<String, Object> request) {
        return callMLService("/api/forecast/demand", request);
    }

    // Customer Segmentation
    @PostMapping("/segment/customer")
    public ResponseEntity<?> getCustomerSegment(@RequestBody Map<String, Object> request) {
        return callMLService("/api/segment/customer", request);
    }

    // Sales Prediction
    @GetMapping("/predict/sales")
    public ResponseEntity<?> predictSales(@RequestParam(defaultValue = "30") int periods) {
        return callMLService("/api/predict/sales?periods=" + periods, null);
    }

    @GetMapping("/health")
    public ResponseEntity<?> health() {
        try {
            String mlServiceUrl = ML_SERVICE_URL + "/health";
            ResponseEntity<Object> response = restTemplate.getForEntity(mlServiceUrl, Object.class);
            @SuppressWarnings("unchecked")
            Map<String, Object> body = (Map<String, Object>) response.getBody();
            return ResponseEntity.ok(body);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
                .body(Map.of("status", "unavailable", "error", e.getMessage()));
        }
    }

    private ResponseEntity<?> callMLService(String endpoint, Map<String, Object> requestBody) {
        try {
            String url = ML_SERVICE_URL + endpoint;
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);

            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);

            ResponseEntity<Object> response;
            if (requestBody != null) {
                response = restTemplate.postForEntity(url, entity, Object.class);
            } else {
                response = restTemplate.getForEntity(url, Object.class);
            }

            if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                return ResponseEntity.ok(response.getBody());
            } else {
                return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to get response from ML service"));
            }
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
                .body(Map.of("error", "ML service unavailable", "message", e.getMessage()));
        }
    }
}





