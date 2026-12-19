package com.algomas.controller;

import com.algomas.model.Creation;
import com.algomas.repository.CreationRepository;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/creations")
public class CreationController {

    private final CreationRepository repository;

    public CreationController(CreationRepository repository) {
        this.repository = repository;
    }

    @GetMapping("/{playerId}")
    public List<Creation> listCreations(
            @PathVariable String playerId,
            @RequestParam(required = false) String type
    ) {
        if (type != null && !type.isBlank()) {
            return repository.findByPlayerIdAndCreationTypeOrderByCreatedAtDesc(playerId, type);
        }
        return repository.findByPlayerIdOrderByCreatedAtDesc(playerId);
    }

    @PostMapping
    public Creation create(@RequestBody Creation creation) {
        creation.setId(null);
        return repository.save(creation);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        if (!repository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        repository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
