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
@Order(1)
public class InitialDataLoader implements CommandLineRunner {
    private final PlayerRepository playerRepository;
    private final TournamentRepository tournamentRepository;
    private final MatchRepository matchRepository;

    public InitialDataLoader(PlayerRepository playerRepository,
                             TournamentRepository tournamentRepository,
                             MatchRepository matchRepository) {
        this.playerRepository = playerRepository;
        this.tournamentRepository = tournamentRepository;
        this.matchRepository = matchRepository;
    }

    @Override
    public void run(String... args) {
        seedPlayers();
        seedTournaments();
        seedMatches();
    }

    private void seedPlayers() {
        List<Player> players = List.of(
                new Player("Carlos Alcaraz", "España 🇪🇸", LocalDate.of(2003, 5, 5), "Derecha", 3,
                        Player.Circuit.ATP, "/jugadores/alcaraz.jpg", "Barcex", "CC BY-SA 4.0",
                        "https://commons.wikimedia.org/wiki/File:25th_Laureus_World_Sports_Awards_-_Red_Carpet_-_Carlos_Alcaraz_-_240422_192324_(cropped).jpg",
                        "Campeón de Grand Slam y uno de los números 1 más jóvenes."),
                new Player("Jannik Sinner", "Italia 🇮🇹", LocalDate.of(2001, 8, 16), "Derecha", 2,
                        Player.Circuit.ATP, "/jugadores/sinner.jpg", "Hameltion", "CC BY-SA 4.0",
                        "https://commons.wikimedia.org/wiki/File:Jannik_Sinner_(2024_US_Open)_04_(cropped).jpg",
                        "Campeón de Grand Slam y ex número 1 del mundo."),
                new Player("Novak Djokovic", "Serbia 🇷🇸", LocalDate.of(1987, 5, 22), "Derecha", 12,
                        Player.Circuit.ATP, "/jugadores/djokovic.png", null, null, null,
                        "Ganador de 24 títulos de Grand Slam y ex número 1 del mundo."),
                new Player("Alexander Zverev", "Alemania 🇩🇪", LocalDate.of(1997, 4, 20), "Derecha", 1,
                        Player.Circuit.ATP, "/jugadores/zverev.png", null, null, null,
                        "Campeón del Masters de fin de año."),
                new Player("Iga Swiatek", "Polonia 🇵🇱", LocalDate.of(2001, 5, 31), "Derecha", 9,
                        Player.Circuit.WTA, "/jugadores/swiatek.png", null, null, null,
                        "Múltiple campeona de Roland Garros."),
                new Player("Aryna Sabalenka", "Bielorrusia 🇧🇾", LocalDate.of(1998, 5, 5), "Derecha", 2,
                        Player.Circuit.WTA, "/jugadores/sabalenka.png", null, null, null,
                        "Número 1 del ranking WTA y campeona de Grand Slam.")
        );

        for (Player player : players) {
            var existente = playerRepository.findByName(player.getName());
            if (existente.isPresent()) {
                existente.get().updateFrom(player);
                playerRepository.save(existente.get());
            } else {
                playerRepository.save(player);
            }
        }
    }

    private void seedTournaments() {
        List<Tournament> tournaments = List.of(
                new Tournament("Australian Open", "Australia", "Melbourne; Grand Slam sobre cancha dura, se disputa en enero."),
                new Tournament("Roland Garros", "Francia", "París; Grand Slam sobre polvo de ladrillo, se disputa en mayo y junio."),
                new Tournament("Wimbledon", "Reino Unido", "Londres; el torneo más antiguo, se juega sobre césped."),
                new Tournament("US Open", "Estados Unidos", "Nueva York; último Grand Slam del año, sobre cancha dura.")
        );

        for (Tournament tournament : tournaments) {
            if (!tournamentRepository.existsByName(tournament.getName())) {
                tournamentRepository.save(tournament);
            }
        }
    }

    private void seedMatches() {
        if (matchRepository.count() > 0) {
            return;
        }

        Player alcaraz = playerRepository.findByName("Carlos Alcaraz")
                .orElseThrow(() -> new IllegalStateException("Missing seeded player: Carlos Alcaraz"));
        Player djokovic = playerRepository.findByName("Novak Djokovic")
                .orElseThrow(() -> new IllegalStateException("Missing seeded player: Novak Djokovic"));
        Tournament wimbledon = tournamentRepository.findByName("Wimbledon")
                .orElseThrow(() -> new IllegalStateException("Missing seeded tournament: Wimbledon"));

        matchRepository.save(new Match(
                alcaraz,
                djokovic,
                alcaraz,
                wimbledon,
                "Final",
                "6-2, 6-2, 7-6(4)",
                LocalDate.of(2024, 7, 14),
                MatchStatus.COMPLETED
        ));
    }
}
