package com.algomas.repository;

import com.algomas.model.UserSharing;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserSharingRepository extends JpaRepository<UserSharing, Long> {
    Optional<UserSharing> findByUserId(Long userId);
    Optional<UserSharing> findByUniquePublicSlug(String uniquePublicSlug);
    boolean existsByUniquePublicSlug(String uniquePublicSlug);
}
