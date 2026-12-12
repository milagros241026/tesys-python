package com.paginaweb.back.data;

import java.time.LocalDate;
import java.util.List;

import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

import com.paginaweb.back.models.Match;
import com.paginaweb.back.models.Match.MatchStatus;
import com.paginaweb.back.models.Player;
import com.paginaweb.back.models.Tournament;
import com.paginaweb.back.repositories.MatchRepository;
import com.paginaweb.back.repositories.PlayerRepository;
import com.paginaweb.back.repositories.TournamentRepository;

@Component
@Order(3)
public class MatchDataLoader implements CommandLineRunner {

    private final MatchRepository matchRepository;
    private final PlayerRepository playerRepository;
    private final TournamentRepository tournamentRepository;

    public MatchDataLoader(MatchRepository matchRepository,
                           PlayerRepository playerRepository,
                           TournamentRepository tournamentRepository) {
        this.matchRepository = matchRepository;
        this.playerRepository = playerRepository;
        this.tournamentRepository = tournamentRepository;
    }

    @Override
    public void run(String... args) {
        List<SeedMatch> matches = List.of(
                new SeedMatch("Novak Djokovic", "Carlos Alcaraz", "Novak Djokovic", "Roland Garros",
                        "Semifinal", "6-3, 5-7, 6-1, 6-1", LocalDate.of(2023, 6, 9)),
                new SeedMatch("Novak Djokovic", "Carlos Alcaraz", "Carlos Alcaraz", "Wimbledon",
                        "Final", "1-6, 7-6(6), 6-1, 3-6, 6-4", LocalDate.of(2023, 7, 16)),
                new SeedMatch("Jannik Sinner", "Novak Djokovic", "Jannik Sinner", "Australian Open",
                        "Semifinal", "6-1, 6-2, 6-7(6), 6-3", LocalDate.of(2024, 1, 26)),
                new SeedMatch("Iga Swiatek", "Aryna Sabalenka", "Iga Swiatek", "Mutua Madrid Open",
                        "Final", "7-5, 4-6, 7-6(7)", LocalDate.of(2024, 5, 4)),
                new SeedMatch("Carlos Alcaraz", "Jannik Sinner", "Carlos Alcaraz", "Roland Garros",
                        "Semifinal", "2-6, 6-3, 3-6, 6-4, 6-3", LocalDate.of(2024, 6, 7)),
                new SeedMatch("Carlos Alcaraz", "Novak Djokovic", "Carlos Alcaraz", "Wimbledon",
                        "Final", "6-2, 6-2, 7-6(4)", LocalDate.of(2024, 7, 14))
        );

        for (SeedMatch seed : matches) {
            Player player1 = requirePlayer(seed.player1());
            Player player2 = requirePlayer(seed.player2());
            Player winner = requirePlayer(seed.winner());
            Tournament tournament = requireTournament(seed.tournament());

            boolean alreadySeeded = matchRepository.findHeadToHead(player1.getId(), player2.getId()).stream()
                    .anyMatch(match -> match.getDate().equals(seed.date())
                            && match.getTournament().getId().equals(tournament.getId()));

            if (!alreadySeeded) {
                matchRepository.save(new Match(
                        player1,
                        player2,
                        winner,
                        tournament,
                        seed.round(),
                        seed.score(),
                        seed.date(),
                        MatchStatus.COMPLETED
                ));
            }
        }
    }

    private Player requirePlayer(String name) {
        return playerRepository.findByName(name)
                .orElseThrow(() -> new IllegalStateException("Missing seeded player: " + name));
    }

    private Tournament requireTournament(String name) {
        return tournamentRepository.findByName(name)
                .orElseThrow(() -> new IllegalStateException("Missing seeded tournament: " + name));
    }

    private record SeedMatch(
            String player1,
            String player2,
            String winner,
            String tournament,
            String round,
            String score,
            LocalDate date) {
    }
}
