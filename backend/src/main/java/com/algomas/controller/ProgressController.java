package com.algomas.controller;

import com.algomas.model.PlayerProgress;
import com.algomas.repository.PlayerProgressRepository;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/progress")
public class ProgressController {

    private final PlayerProgressRepository repository;

    public ProgressController(PlayerProgressRepository repository) {
        this.repository = repository;
    }

    @GetMapping("/{playerId}")
    public PlayerProgress getProgress(@PathVariable String playerId) {
        return repository.findById(playerId).orElseGet(() -> {
            PlayerProgress fresh = new PlayerProgress();
            fresh.setPlayerId(playerId);
            return repository.save(fresh);
        });
    }

    @PutMapping("/{playerId}")
    public PlayerProgress saveProgress(
            @PathVariable String playerId,
            @RequestBody PlayerProgress incoming
    ) {
        PlayerProgress existing = repository.findById(playerId).orElseGet(() -> {
            PlayerProgress fresh = new PlayerProgress();
            fresh.setPlayerId(playerId);
            return fresh;
        });

        existing.setDisplayName(
                incoming.getDisplayName() != null && !incoming.getDisplayName().isBlank()
                        ? incoming.getDisplayName()
                        : existing.getDisplayName()
        );
        existing.setXp(Math.max(0, incoming.getXp()));
        existing.setLevelNum(Math.max(1, incoming.getLevelNum()));
        existing.setStars(Math.max(0, incoming.getStars()));
        existing.setExploredWorldsJson(
                incoming.getExploredWorldsJson() != null ? incoming.getExploredWorldsJson() : "[]"
        );
        existing.setAchievementsJson(
                incoming.getAchievementsJson() != null ? incoming.getAchievementsJson() : "[]"
        );

        return repository.save(existing);
    }
}
