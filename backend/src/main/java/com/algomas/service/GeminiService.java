package com.algomas.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.List;
import java.util.Map;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class GeminiService {

    @Value("${gemini.api.key:}")
    private String apiKey;

    @Value("${gemini.api.model:gemini-2.0-flash}")
    private String model;

    private final ObjectMapper objectMapper = new ObjectMapper();
    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(10))
            .build();

    public boolean isConfigured() {
        return apiKey != null && !apiKey.isBlank();
    }

    public Map<String, Object> generateDream(String prompt, String vibe, String format) {
        String systemInstruction = "You are the AI Dream Architect of AlgoMas – The Christmas Multiverse, "
                + "a cosmic holiday universe blending algorithms, artificial intelligence, and Christmas magic. "
                + "Create a vivid, enchanting, family-friendly response (120-200 words) formatted cleanly.";
        String userText = systemInstruction
                + "\n\nVibe: " + vibe
                + "\nFormat: " + format
                + "\nDream Prompt: " + prompt;

        if (isConfigured()) {
            try {
                String text = callGemini(userText);
                return Map.of(
                        "source", "gemini",
                        "title", buildTitle(prompt, vibe),
                        "content", text,
                        "vibe", vibe,
                        "format", format
                );
            } catch (Exception ignored) {
                // Gracefully fall back to offline procedural generator
            }
        }

        return Map.of(
                "source", "offline-fallback",
                "title", buildTitle(prompt, vibe),
                "content", offlineDream(prompt, vibe, format),
                "vibe", vibe,
                "format", format
        );
    }

    public Map<String, Object> chatWithCharacter(String character, String message) {
        String persona = switch (character.toLowerCase()) {
            case "santa" -> "You are Quantum Santa, a warm, joyful, tech-savvy Santa guiding explorers across AlgoMas.";
            case "elf" -> "You are Nova, a cheerful elf AI engineer building sleigh routing algorithms and aurora shaders.";
            default -> "You are Lumina, the Cosmic Star Guide of AlgoMas – The Christmas Multiverse.";
        };
        String userText = persona + " Keep replies warm, imaginative, and concise (2-4 sentences).\nExplorer: " + message;

        if (isConfigured()) {
            try {
                String reply = callGemini(userText);
                return Map.of("source", "gemini", "character", character, "reply", reply);
            } catch (Exception ignored) {
                // Gracefully fall back
            }
        }

        return Map.of(
                "source", "offline-fallback",
                "character", character,
                "reply", offlineChat(character, message)
        );
    }

    private String callGemini(String promptText) throws Exception {
        String endpoint = "https://generativelanguage.googleapis.com/v1beta/models/"
                + model + ":generateContent?key=" + apiKey;

        Map<String, Object> body = Map.of(
                "contents", List.of(Map.of(
                        "parts", List.of(Map.of("text", promptText))
                ))
        );

        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(endpoint))
                .header("Content-Type", "application/json")
                .timeout(Duration.ofSeconds(20))
                .POST(HttpRequest.BodyPublishers.ofString(objectMapper.writeValueAsString(body)))
                .build();

        HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
        if (response.statusCode() >= 400) {
            throw new IllegalStateException("Gemini API returned HTTP " + response.statusCode());
        }

        JsonNode root = objectMapper.readTree(response.body());
        JsonNode textNode = root.path("candidates").path(0).path("content").path("parts").path(0).path("text");
        if (textNode.isMissingNode() || textNode.asText().isBlank()) {
            throw new IllegalStateException("Empty Gemini response");
        }
        return textNode.asText().trim();
    }

    private String buildTitle(String prompt, String vibe) {
        String trimmed = prompt.length() > 38 ? prompt.substring(0, 38) + "…" : prompt;
        return vibe + ": " + trimmed;
    }

    private String offlineDream(String prompt, String vibe, String format) {
        return switch (format.toLowerCase()) {
            case "poem" -> "Beneath the aurora’s binary glow,\n"
                    + "Where starlight algorithms gently flow,\n"
                    + "A " + vibe.toLowerCase() + " world begins to gleam:\n"
                    + "“" + prompt + "” — a living winter dream.\n\n"
                    + "Golden chimes compute each flake that falls,\n"
                    + "While laughter echoes through crystal halls.\n"
                    + "Keep this spark, explorer bright—\n"
                    + "Magic compiles in the cosmic night.";
            case "planet" -> "🪐 Newly Discovered Sector: " + prompt + "\n\n"
                    + "Atmosphere: " + vibe + " aurora ribbons laced with peppermint stardust.\n"
                    + "Core Algorithm: Recursive snowflake crystallization synced to sleigh-bell resonance.\n"
                    + "Landmarks: Floating obsidian-and-gold pine sanctuaries, quantum gift observatories, and warm amber lanterns that greet travelers with music.\n"
                    + "Traveler Note: Configure GEMINI_API_KEY on the backend to unlock live generative expansion!";
            default -> "Far beyond the seventh portal of AlgoMas, the " + vibe.toLowerCase()
                    + " horizon shimmered as your dream took form: " + prompt + ". "
                    + "Tiny light-code sprites drifted down like snowflakes, weaving bridges of spun gold between crystalline pines. "
                    + "In the distance, sleigh bells chimed in perfect harmonic sequence, lighting up every glowing window across the nebula. "
                    + "Even in offline mode, the Multiverse remembers this spark — return whenever you wish to wander deeper through the winter stars.";
        };
    }

    private String offlineChat(String character, String message) {
        String lower = message.toLowerCase();
        if (lower.contains("algorithm") || lower.contains("code") || lower.contains("sort")) {
            return "Ho ho! In the Code Universe, we love tuning Quick Sort on twinkling tree lights and growing Koch fractal snowflakes. Visit Planet 3 to experiment live!";
        }
        if (lower.contains("sleigh") || lower.contains("route") || lower.contains("deliver")) {
            return "My sleigh navigation uses greedy shortest-path routing! Fly over to Planet 2 (Santa Delivery Simulator) and see if you can beat my distance record.";
        }
        if (lower.contains("escape") || lower.contains("puzzle") || lower.contains("hint")) {
            return "In the Escape Room vault, decode the Caesar shift by rolling the cipher wheel, match the binary bulbs to the target number, and trace the star sequence!";
        }
        if ("elf".equalsIgnoreCase(character)) {
            return "Nova here! Every star you collect powers our aurora relays across all seven planets. Try placing cottages in the City Builder or crafting a custom dream in Planet 7!";
        }
        return "Ho ho ho! Welcome to AlgoMas, traveler! Seven glowing worlds await your curiosity — from shortest-path sleigh runs to our AI Dream Generator.";
    }
}
