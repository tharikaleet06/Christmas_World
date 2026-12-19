package com.algomas.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import java.time.Instant;

@Entity
@Table(name = "christmas_wishes")
public class ChristmasWish {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "wish_text", nullable = false, length = 240)
    private String wishText;

    @Column(name = "personal_message", columnDefinition = "TEXT")
    private String personalMessage;

    @Column(name = "stationery", nullable = false, length = 40)
    private String stationery = "golden-star";

    @Column(name = "stamp", nullable = false, length = 20)
    private String stamp = "⭐";

    @Column(name = "sticker", length = 20)
    private String sticker = "";

    @Column(name = "status", nullable = false, length = 40)
    private String status = "RECEIVED_BY_SANTA";

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    @PrePersist
    public void onCreate() {
        this.createdAt = Instant.now();
    }

    public Long getId() { return id; }
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public String getWishText() { return wishText; }
    public void setWishText(String wishText) { this.wishText = wishText; }
    public String getPersonalMessage() { return personalMessage; }
    public void setPersonalMessage(String personalMessage) { this.personalMessage = personalMessage; }
    public String getStationery() { return stationery; }
    public void setStationery(String stationery) { this.stationery = stationery; }
    public String getStamp() { return stamp; }
    public void setStamp(String stamp) { this.stamp = stamp; }
    public String getSticker() { return sticker; }
    public void setSticker(String sticker) { this.sticker = sticker; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public Instant getCreatedAt() { return createdAt; }
}
