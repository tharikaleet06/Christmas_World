package com.algomas.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import java.time.Instant;

@Entity
@Table(name = "player_progress")
public class PlayerProgress {

    @Id
    @Column(name = "player_id", length = 80)
    private String playerId;

    @Column(name = "display_name", nullable = false, length = 80)
    private String displayName = "Star Voyager";

    @Column(name = "xp", nullable = false)
    private int xp = 0;

    @Column(name = "level_num", nullable = false)
    private int levelNum = 1;

    @Column(name = "stars", nullable = false)
    private int stars = 0;

    @Column(name = "explored_worlds_json", columnDefinition = "TEXT")
    private String exploredWorldsJson = "[]";

    @Column(name = "achievements_json", columnDefinition = "TEXT")
    private String achievementsJson = "[]";

    @Column(name = "updated_at")
    private Instant updatedAt;

    @PrePersist
    @PreUpdate
    public void touch() {
        this.updatedAt = Instant.now();
    }

    public String getPlayerId() { return playerId; }
    public void setPlayerId(String playerId) { this.playerId = playerId; }

    public String getDisplayName() { return displayName; }
    public void setDisplayName(String displayName) { this.displayName = displayName; }

    public int getXp() { return xp; }
    public void setXp(int xp) { this.xp = xp; }

    public int getLevelNum() { return levelNum; }
    public void setLevelNum(int levelNum) { this.levelNum = levelNum; }

    public int getStars() { return stars; }
    public void setStars(int stars) { this.stars = stars; }

    public String getExploredWorldsJson() { return exploredWorldsJson; }
    public void setExploredWorldsJson(String exploredWorldsJson) { this.exploredWorldsJson = exploredWorldsJson; }

    public String getAchievementsJson() { return achievementsJson; }
    public void setAchievementsJson(String achievementsJson) { this.achievementsJson = achievementsJson; }

    public Instant getUpdatedAt() { return updatedAt; }
}
