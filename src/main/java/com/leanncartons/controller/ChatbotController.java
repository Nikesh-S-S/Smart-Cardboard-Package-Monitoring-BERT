package com.leanncartons.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;

import java.util.Map;

@RestController
@RequestMapping("/api/chatbot")
@CrossOrigin(origins = "*")
public class ChatbotController {

    private static final String PYTHON_SERVICE_URL = "http://localhost:5000";
    private final RestTemplate restTemplate;

    @Autowired
    public ChatbotController(RestTemplate restTemplate) {
        this.restTemplate = restTemplate;
    }

    @PostMapping("/chat")
    public ResponseEntity<?> chat(@RequestBody Map<String, String> request) {
        try {
            String message = request.get("message");
            if (message == null || message.trim().isEmpty()) {
                return ResponseEntity.badRequest()
                    .body(Map.of("error", "Message is required"));
            }

            // Call Python BERT service
            String pythonServiceUrl = PYTHON_SERVICE_URL + "/chat";
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            
            Map<String, String> requestBody = Map.of("message", message);
            HttpEntity<Map<String, String>> entity = new HttpEntity<>(requestBody, headers);

            ResponseEntity<Object> response = restTemplate.postForEntity(
                pythonServiceUrl, entity, Object.class);

            if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                @SuppressWarnings("unchecked")
                Map<String, Object> body = (Map<String, Object>) response.getBody();
                return ResponseEntity.ok(body);
            } else {
                return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to get response from AI service"));
            }

        } catch (Exception e) {
            // Fallback response if Python service is not available
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
                .body(Map.of(
                    "response", "I'm currently unavailable. Please try again later or contact us directly.",
                    "type", "error",
                    "error", e.getMessage()
                ));
        }
    }

    @GetMapping("/health")
    public ResponseEntity<?> health() {
        try {
            String pythonServiceUrl = PYTHON_SERVICE_URL + "/health";
            ResponseEntity<Object> response = restTemplate.getForEntity(
                pythonServiceUrl, Object.class);
            @SuppressWarnings("unchecked")
            Map<String, Object> body = (Map<String, Object>) response.getBody();
            return ResponseEntity.ok(body);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
                .body(Map.of("status", "unavailable", "error", e.getMessage()));
        }
    }
}

