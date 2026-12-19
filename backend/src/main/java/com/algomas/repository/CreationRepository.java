package com.algomas.repository;

import com.algomas.model.Creation;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CreationRepository extends JpaRepository<Creation, Long> {
    List<Creation> findByPlayerIdOrderByCreatedAtDesc(String playerId);
    List<Creation> findByPlayerIdAndCreationTypeOrderByCreatedAtDesc(String playerId, String creationType);
}
