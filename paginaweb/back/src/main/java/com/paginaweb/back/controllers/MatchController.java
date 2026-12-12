package com.paginaweb.back.controllers;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.paginaweb.back.models.Match;
import com.paginaweb.back.models.Match.MatchStatus;
import com.paginaweb.back.repositories.MatchRepository;

@RestController
@RequestMapping("/api/matches")
public class MatchController {

    private final MatchRepository matchRepository;

    public MatchController(MatchRepository matchRepository) {
        this.matchRepository = matchRepository;
    }

    @GetMapping("/h2h")
    public ResponseEntity<HeadToHeadResponse> getHeadToHead(
            @RequestParam UUID playerA,
            @RequestParam UUID playerB) {
        List<Match> matches = matchRepository.findHeadToHead(playerA, playerB);
        int winsA = countWins(matches, playerA);
        int winsB = countWins(matches, playerB);
        List<HeadToHeadMatch> matchDtos = matches.stream()
                .map(MatchController::toDto)
                .toList();

        return ResponseEntity.ok(new HeadToHeadResponse(winsA, winsB, matchDtos));
    }

    private static int countWins(List<Match> matches, UUID playerId) {
        return (int) matches.stream()
                .filter(match -> isFinished(match.getStatus()))
                .filter(match -> match.getWinner() != null)
                .filter(match -> match.getWinner().getId().equals(playerId))
                .count();
    }

    private static boolean isFinished(MatchStatus status) {
        return status == MatchStatus.COMPLETED
                || status == MatchStatus.RETIRED
                || status == MatchStatus.WALKOVER;
    }

    private static HeadToHeadMatch toDto(Match match) {
        return new HeadToHeadMatch(
                match.getDate(),
                match.getTournament().getName(),
                match.getRound(),
                match.getTournament().getSurface(),
                match.getWinner() == null ? null : match.getWinner().getName(),
                match.getScore()
        );
    }

    public record HeadToHeadResponse(int winsA, int winsB, List<HeadToHeadMatch> matches) {
    }

    public record HeadToHeadMatch(
            LocalDate date,
            String tournament,
            String round,
            String surface,
            String winner,
            String score) {
    }
}
