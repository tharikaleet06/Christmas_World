package com.algomas.controller;

import com.algomas.service.GeminiService;
import java.util.Map;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class HealthController {

    private final GeminiService geminiService;

    public HealthController(GeminiService geminiService) {
        this.geminiService = geminiService;
    }

    @GetMapping("/health")
    public Map<String, Object> health() {
        return Map.of(
                "status", "online",
                "service", "NORTH POLE OS — Santa's Christmas Command Center API",
                "geminiConfigured", geminiService.isConfigured()
        );
    }
}
