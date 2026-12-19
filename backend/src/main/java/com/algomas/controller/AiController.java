package com.algomas.controller;

import com.algomas.service.GeminiService;
import java.util.Map;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/ai")
public class AiController {

    private final GeminiService geminiService;

    public AiController(GeminiService geminiService) {
        this.geminiService = geminiService;
    }

    @PostMapping("/dream")
    public Map<String, Object> generateDream(@RequestBody Map<String, String> body) {
        String prompt = body.getOrDefault("prompt", "A floating crystal village lit by northern lights");
        String vibe = body.getOrDefault("vibe", "Cosmic Sci-Fi");
        String format = body.getOrDefault("format", "story");
        return geminiService.generateDream(prompt, vibe, format);
    }

    @PostMapping("/chat")
    public Map<String, Object> chat(@RequestBody Map<String, String> body) {
        String character = body.getOrDefault("character", "santa");
        String message = body.getOrDefault("message", "Hello!");
        return geminiService.chatWithCharacter(character, message);
    }
}
