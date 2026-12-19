package com.algomas.controller;

import com.algomas.model.AppUser;
import com.algomas.model.ChristmasLetter;
import com.algomas.model.UserSharing;
import com.algomas.repository.AppUserRepository;
import com.algomas.repository.ChristmasLetterRepository;
import com.algomas.repository.UserSharingRepository;
import jakarta.servlet.http.HttpServletRequest;
import java.time.Instant;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/public/christmas")
public class PublicChristmasController {

    private final UserSharingRepository sharingRepo;
    private final AppUserRepository userRepo;
    private final ChristmasLetterRepository letterRepo;
    private final Map<String, Deque<Long>> rateMap = new ConcurrentHashMap<>();
    private static final int MAX_PER_MIN = 5;

    public PublicChristmasController(
            UserSharingRepository sharingRepo,
            AppUserRepository userRepo,
            ChristmasLetterRepository letterRepo
    ) {
        this.sharingRepo = sharingRepo;
        this.userRepo = userRepo;
        this.letterRepo = letterRepo;
    }

    // PUBLIC: returns ONLY safe invitation info (ZERO letters ever exposed!)
    @GetMapping("/{slug}")
    public ResponseEntity<?> getPublicInfo(@PathVariable String slug) {
        UserSharing sharing = sharingRepo.findByUniquePublicSlug(slug).orElse(null);
        if (sharing == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("error", "This Christmas Wonderland link was not found."));
        }
        AppUser owner = userRepo.findById(sharing.getUserId()).orElse(null);
        if (owner == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
        }
        return ResponseEntity.ok(Map.of(
                "ownerName", owner.getName(),
                "slug", slug,
                "letterCount", letterRepo.countByRecipientUserId(owner.getId())
        ));
    }

    // PUBLIC WRITE-ONLY: friends send a letter specifically to the slug owner
    @PostMapping("/{slug}/letters")
    public ResponseEntity<?> submitLetter(
            @PathVariable String slug,
            @RequestBody Map<String, Object> payload,
            HttpServletRequest request
    ) {
        UserSharing sharing = sharingRepo.findByUniquePublicSlug(slug).orElse(null);
        if (sharing == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("error", "This Christmas Wonderland link was not found."));
        }

        // Spam honeypot check
        Object honeypot = payload.get("website");
        if (honeypot != null && !honeypot.toString().isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Submission rejected."));
        }

        if (isRateLimited(request.getRemoteAddr() + ":" + slug)) {
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS)
                    .body(Map.of("error", "Please wait a minute before sending another letter."));
        }

        String senderName = clean(payload.get("senderName"), 80);
        String greeting = defaultIfBlank(clean(payload.get("greeting"), 120), "Merry Christmas!");
        String message = clean(payload.get("message"), 1200);

        if (senderName.isBlank() || message.isBlank()) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "Please provide your name and personal message."));
        }

        ChristmasLetter letter = new ChristmasLetter();
        letter.setRecipientUserId(sharing.getUserId());
        letter.setSenderName(senderName);
        letter.setGreeting(greeting);
        letter.setMessage(message);
        letter.setMemory(clean(payload.get("memory"), 300));
        letter.setWishForOwner(clean(payload.get("wishForOwner"), 200));
        letter.setStationery(defaultIfBlank(clean(payload.get("stationery"), 40), "snowflake"));
        letter.setEnvelopeColor(defaultIfBlank(clean(payload.get("envelopeColor"), 40), "cream"));
        letter.setStamp(defaultIfBlank(clean(payload.get("stamp"), 20), "⭐"));
        letter.setSticker(clean(payload.get("sticker"), 20));
        letter.setLetterType("FRIEND");

        ChristmasLetter saved = letterRepo.save(letter);
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
                "id", saved.getId(),
                "status", "delivered",
                "letterCount", letterRepo.countByRecipientUserId(sharing.getUserId())
        ));
    }

    private boolean isRateLimited(String key) {
        long now = Instant.now().toEpochMilli();
        Deque<Long> q = rateMap.computeIfAbsent(key, k -> new ArrayDeque<>());
        synchronized (q) {
            while (!q.isEmpty() && q.peekFirst() < now - 60_000L) q.pollFirst();
            if (q.size() >= MAX_PER_MIN) return true;
            q.addLast(now);
            return false;
        }
    }

    private String clean(Object val, int max) {
        if (val == null) return "";
        String t = val.toString().trim();
        return t.length() > max ? t.substring(0, max) : t;
    }

    private String defaultIfBlank(String s, String fallback) {
        return s.isBlank() ? fallback : s;
    }
}
