-- Santa's Magical Christmas World — Multi-User Private Mailbox Schema (MySQL 8+)
CREATE DATABASE IF NOT EXISTS christmas_world CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE christmas_world;

CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(80) NOT NULL,
    email VARCHAR(160) NOT NULL UNIQUE,
    password_hash VARCHAR(100) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS user_sharing (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE,
    unique_public_slug VARCHAR(90) NOT NULL UNIQUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_sharing_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS christmas_letters (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    sender_name VARCHAR(80) NOT NULL,
    recipient_user_id BIGINT NOT NULL,
    greeting VARCHAR(120) NOT NULL DEFAULT 'Merry Christmas!',
    message TEXT NOT NULL,
    memory VARCHAR(300),
    wish_for_owner VARCHAR(200),
    stationery VARCHAR(40) NOT NULL DEFAULT 'snowflake',
    envelope_color VARCHAR(40) NOT NULL DEFAULT 'cream',
    stamp VARCHAR(20) NOT NULL DEFAULT '⭐',
    sticker VARCHAR(20) DEFAULT '',
    letter_type VARCHAR(24) NOT NULL DEFAULT 'FRIEND',
    is_favourite BOOLEAN NOT NULL DEFAULT FALSE,
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_letters_recipient (recipient_user_id, created_at DESC),
    CONSTRAINT fk_letters_recipient FOREIGN KEY (recipient_user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS christmas_wishes (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    wish_text VARCHAR(240) NOT NULL,
    personal_message TEXT,
    stationery VARCHAR(40) NOT NULL DEFAULT 'golden-star',
    stamp VARCHAR(20) NOT NULL DEFAULT '⭐',
    sticker VARCHAR(20) DEFAULT '',
    status VARCHAR(40) NOT NULL DEFAULT 'RECEIVED_BY_SANTA',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_wishes_user (user_id, created_at DESC),
    CONSTRAINT fk_wishes_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS user_preferences (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE,
    saved_settings LONGTEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_prefs_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
