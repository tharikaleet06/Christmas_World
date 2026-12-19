package com.algomas.controller;

import com.algomas.model.AppUser;
import com.algomas.model.ChristmasWish;
import com.algomas.model.UserSharing;
import com.algomas.repository.AppUserRepository;
import com.algomas.repository.ChristmasWishRepository;
import com.algomas.repository.UserSharingRepository;
import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/users/me")
public class UserController {

    private final AppUserRepository userRepo;
    private final UserSharingRepository sharingRepo;
    private final ChristmasWishRepository wishRepo;

    public UserController(
            AppUserRepository userRepo,
            UserSharingRepository sharingRepo,
            ChristmasWishRepository wishRepo
    ) {
        this.userRepo = userRepo;
        this.sharingRepo = sharingRepo;
        this.wishRepo = wishRepo;
    }

    @GetMapping
    public ResponseEntity<?> profile(Authentication auth) {
        Long userId = (Long) auth.getPrincipal();
        AppUser user = userRepo.findById(userId).orElse(null);
        if (user == null) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        String slug = sharingRepo.findByUserId(userId).map(UserSharing::getUniquePublicSlug).orElse("");
        return ResponseEntity.ok(Map.of(
                "id", user.getId(),
                "name", user.getName(),
                "email", user.getEmail(),
                "shareSlug", slug
        ));
    }

    @GetMapping("/sharing-link")
    public ResponseEntity<?> sharingLink(Authentication auth) {
        Long userId = (Long) auth.getPrincipal();
        String slug = sharingRepo.findByUserId(userId)
                .map(UserSharing::getUniquePublicSlug)
                .orElse("");
        if (slug.isBlank()) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(Map.of(
                "slug", slug,
                "path", "/christmas/" + slug
        ));
    }

    @GetMapping("/wishes")
    public List<ChristmasWish> myWishes(Authentication auth) {
        Long userId = (Long) auth.getPrincipal();
        return wishRepo.findByUserIdOrderByCreatedAtDesc(userId);
    }

    @PostMapping("/wishes")
    public ResponseEntity<?> saveWish(Authentication auth, @RequestBody Map<String, String> body) {
        Long userId = (Long) auth.getPrincipal();
        String wishText = clean(body.get("wishText"), 240);
        if (wishText.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Please write your Christmas wish."));
        }
        ChristmasWish wish = new ChristmasWish();
        wish.setUserId(userId);
        wish.setWishText(wishText);
        wish.setPersonalMessage(clean(body.get("personalMessage"), 1200));
        wish.setStationery(defaultIfBlank(clean(body.get("stationery"), 40), "golden-star"));
        wish.setStamp(defaultIfBlank(clean(body.get("stamp"), 20), "⭐"));
        wish.setSticker(clean(body.get("sticker"), 20));
        wish.setStatus("RECEIVED_BY_SANTA");
        return ResponseEntity.status(HttpStatus.CREATED).body(wishRepo.save(wish));
    }

    private String clean(String s, int max) {
        if (s == null) return "";
        String t = s.trim();
        return t.length() > max ? t.substring(0, max) : t;
    }

    private String defaultIfBlank(String s, String fallback) {
        return s.isBlank() ? fallback : s;
    }
}
