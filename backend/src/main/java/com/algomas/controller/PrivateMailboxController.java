package com.algomas.controller;

import com.algomas.model.ChristmasLetter;
import com.algomas.repository.ChristmasLetterRepository;
import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/mailbox")
public class PrivateMailboxController {

    private final ChristmasLetterRepository letterRepo;

    public PrivateMailboxController(ChristmasLetterRepository letterRepo) {
        this.letterRepo = letterRepo;
    }

    private Long currentUserId(Authentication auth) {
        return (Long) auth.getPrincipal();
    }

    @GetMapping
    public Map<String, Object> listMyLetters(Authentication auth) {
        Long uid = currentUserId(auth);
        List<ChristmasLetter> letters = letterRepo.findByRecipientUserIdOrderByCreatedAtDesc(uid);
        long unread = letterRepo.countByRecipientUserIdAndReadFalse(uid);
        return Map.of(
                "letters", letters,
                "totalCount", letters.size(),
                "unreadCount", unread
        );
    }

    @GetMapping("/{letterId}")
    public ResponseEntity<?> getMyLetter(@PathVariable Long letterId, Authentication auth) {
        Long uid = currentUserId(auth);
        return letterRepo.findByIdAndRecipientUserId(letterId, uid)
                .<ResponseEntity<?>>map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of("error", "Letter not found in your private mailbox.")));
    }

    @PatchMapping("/{letterId}/read")
    public ResponseEntity<?> markRead(@PathVariable Long letterId, Authentication auth) {
        Long uid = currentUserId(auth);
        return letterRepo.findByIdAndRecipientUserId(letterId, uid)
                .<ResponseEntity<?>>map(letter -> {
                    letter.setRead(true);
                    return ResponseEntity.ok(letterRepo.save(letter));
                })
                .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of("error", "Letter not found in your private mailbox.")));
    }

    @PatchMapping("/{letterId}/favourite")
    public ResponseEntity<?> toggleFavourite(@PathVariable Long letterId, Authentication auth) {
        Long uid = currentUserId(auth);
        return letterRepo.findByIdAndRecipientUserId(letterId, uid)
                .<ResponseEntity<?>>map(letter -> {
                    letter.setFavourite(!letter.isFavourite());
                    return ResponseEntity.ok(letterRepo.save(letter));
                })
                .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of("error", "Letter not found in your private mailbox.")));
    }

    @DeleteMapping("/{letterId}")
    public ResponseEntity<?> deleteLetter(@PathVariable Long letterId, Authentication auth) {
        Long uid = currentUserId(auth);
        return letterRepo.findByIdAndRecipientUserId(letterId, uid)
                .<ResponseEntity<?>>map(letter -> {
                    letterRepo.delete(letter);
                    return ResponseEntity.noContent().build();
                })
                .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of("error", "Letter not found in your private mailbox.")));
    }
}
