package com.algomas.repository;

import com.algomas.model.ChristmasWish;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ChristmasWishRepository extends JpaRepository<ChristmasWish, Long> {
    List<ChristmasWish> findByUserIdOrderByCreatedAtDesc(Long userId);
}
