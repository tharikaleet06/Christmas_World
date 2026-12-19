package com.algomas.repository;

import com.algomas.model.ChristmasLetter;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ChristmasLetterRepository extends JpaRepository<ChristmasLetter, Long> {
    List<ChristmasLetter> findByRecipientUserIdOrderByCreatedAtDesc(Long recipientUserId);
    Optional<ChristmasLetter> findByIdAndRecipientUserId(Long id, Long recipientUserId);
    long countByRecipientUserId(Long recipientUserId);
    long countByRecipientUserIdAndReadFalse(Long recipientUserId);
}
