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
@Table(name = "christmas_letters")
public class ChristmasLetter {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "sender_name", nullable = false, length = 80)
    private String senderName;

    @Column(name = "recipient_user_id", nullable = false)
    private Long recipientUserId;

    @Column(name = "greeting", nullable = false, length = 120)
    private String greeting = "Merry Christmas!";

    @Column(name = "message", nullable = false, columnDefinition = "TEXT")
    private String message;

    @Column(name = "memory", length = 300)
    private String memory;

    @Column(name = "wish_for_owner", length = 200)
    private String wishForOwner;

    @Column(name = "stationery", nullable = false, length = 40)
    private String stationery = "snowflake";

    @Column(name = "envelope_color", nullable = false, length = 40)
    private String envelopeColor = "cream";

    @Column(name = "stamp", nullable = false, length = 20)
    private String stamp = "⭐";

    @Column(name = "sticker", length = 20)
    private String sticker = "";

    @Column(name = "letter_type", nullable = false, length = 24)
    private String letterType = "FRIEND";

    @Column(name = "is_favourite", nullable = false)
    private boolean favourite = false;

    @Column(name = "is_read", nullable = false)
    private boolean read = false;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    @PrePersist
    public void onCreate() {
        this.createdAt = Instant.now();
    }

    public Long getId() { return id; }
    public String getSenderName() { return senderName; }
    public void setSenderName(String senderName) { this.senderName = senderName; }
    public Long getRecipientUserId() { return recipientUserId; }
    public void setRecipientUserId(Long recipientUserId) { this.recipientUserId = recipientUserId; }
    public String getGreeting() { return greeting; }
    public void setGreeting(String greeting) { this.greeting = greeting; }
    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
    public String getMemory() { return memory; }
    public void setMemory(String memory) { this.memory = memory; }
    public String getWishForOwner() { return wishForOwner; }
    public void setWishForOwner(String wishForOwner) { this.wishForOwner = wishForOwner; }
    public String getStationery() { return stationery; }
    public void setStationery(String stationery) { this.stationery = stationery; }
    public String getEnvelopeColor() { return envelopeColor; }
    public void setEnvelopeColor(String envelopeColor) { this.envelopeColor = envelopeColor; }
    public String getStamp() { return stamp; }
    public void setStamp(String stamp) { this.stamp = stamp; }
    public String getSticker() { return sticker; }
    public void setSticker(String sticker) { this.sticker = sticker; }
    public String getLetterType() { return letterType; }
    public void setLetterType(String letterType) { this.letterType = letterType; }
    public boolean isFavourite() { return favourite; }
    public void setFavourite(boolean favourite) { this.favourite = favourite; }
    public boolean isRead() { return read; }
    public void setRead(boolean read) { this.read = read; }
    public Instant getCreatedAt() { return createdAt; }
}
