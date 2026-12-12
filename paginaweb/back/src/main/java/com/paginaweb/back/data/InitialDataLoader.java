package com.paginaweb.back.data;

import java.time.LocalDate;
import java.util.List;

import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

import com.paginaweb.back.models.Player;
import com.paginaweb.back.models.Tournament;
import com.paginaweb.back.repositories.PlayerRepository;
import com.paginaweb.back.repositories.TournamentRepository;

@Component
@Order(1)
public class InitialDataLoader implements CommandLineRunner {
    private final PlayerRepository playerRepository;
    private final TournamentRepository tournamentRepository;

    public InitialDataLoader(PlayerRepository playerRepository,
                             TournamentRepository tournamentRepository) {
        this.playerRepository = playerRepository;
        this.tournamentRepository = tournamentRepository;
    }

    @Override
    public void run(String... args) {
        seedPlayers();
        seedTournaments();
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
                new Tournament("Australian Open", "Melbourne Park", "Australia", "Pista dura",
                        Tournament.Category.GRAND_SLAM, "Melbourne", "Enero",
                        "Primer Grand Slam del año, conocido por su calor intenso y sus encuentros nocturnos."),
                new Tournament("Roland Garros", "Stade Roland-Garros", "Francia", "Polvo de ladrillo",
                        Tournament.Category.GRAND_SLAM, "París", "Mayo - Junio",
                        "Único Grand Slam sobre polvo de ladrillo, premiado por su exigencia física y técnica."),
                new Tournament("Wimbledon", "All England Lawn Tennis and Croquet Club", "Reino Unido", "Césped",
                        Tournament.Category.GRAND_SLAM, "Londres", "Junio - Julio",
                        "El torneo de tenis más antiguo del mundo, famoso por su césped, tradición y vestimenta blanca."),
                new Tournament("US Open", "USTA Billie Jean King National Tennis Center", "Estados Unidos",
                        "Pista dura", Tournament.Category.GRAND_SLAM, "Nueva York", "Agosto - Septiembre",
                        "Grand Slam disputado en pista dura y reconocido por su ambiente nocturno y su público vibrante."),
                new Tournament("Mutua Madrid Open", "Caja Mágica", "España", "Polvo de ladrillo",
                        Tournament.Category.WTA_1000, "Madrid", "Abril - Mayo",
                        "Torneo WTA 1000 sobre polvo de ladrillo.")
        );

        for (Tournament tournament : tournaments) {
            var existente = tournamentRepository.findByName(tournament.getName());
            if (existente.isPresent()) {
                existente.get().updateFrom(tournament);
                tournamentRepository.save(existente.get());
            } else {
                tournamentRepository.save(tournament);
            }
        }
    }
}
