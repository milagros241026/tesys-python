package com.paginaweb.back.controllers;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.paginaweb.back.models.Tournament;
import com.paginaweb.back.repositories.TournamentRepository;

@RestController
@RequestMapping("/api/tournaments")
public class TournamentController {

    private final TournamentRepository tournamentRepository;

    public TournamentController(TournamentRepository tournamentRepository) {
        this.tournamentRepository = tournamentRepository;
    }

    @GetMapping
    public ResponseEntity<List<Tournament>> getTournaments(
            @RequestParam(required = false) Tournament.Category category) {
        List<Tournament> tournaments = category == null
                ? tournamentRepository.findAll()
                : tournamentRepository.findByCategory(category);
        return ResponseEntity.ok(tournaments);
    }
}
