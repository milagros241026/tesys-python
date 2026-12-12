package com.paginaweb.back.controllers;

import java.net.URI;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import com.paginaweb.back.models.Match;
import com.paginaweb.back.models.Player;
import com.paginaweb.back.repositories.MatchRepository;
import com.paginaweb.back.repositories.PlayerRepository;
import com.paginaweb.back.repositories.UserRepository;

@RestController
@RequestMapping("/api/players")
public class PlayerController {

    private final PlayerRepository playerRepository;
    private final MatchRepository matchRepository;
    private final UserRepository userRepository;

    public PlayerController(
            PlayerRepository playerRepository,
            MatchRepository matchRepository,
            UserRepository userRepository) {
        this.playerRepository = playerRepository;
        this.matchRepository = matchRepository;
        this.userRepository = userRepository;
    }

    @GetMapping
    public ResponseEntity<List<Player>> getAllPlayers() {
        return ResponseEntity.ok(playerRepository.findAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Player> getPlayerById(@PathVariable UUID id) {
        return playerRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<Player> createPlayer(@Valid @RequestBody PlayerRequest request) {
        Player savedPlayer = playerRepository.save(request.toPlayer());
        URI location = ServletUriComponentsBuilder.fromCurrentRequest()
                .path("/{id}")
                .buildAndExpand(savedPlayer.getId())
                .toUri();
        return ResponseEntity.created(location).body(savedPlayer);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Player> updatePlayer(
            @PathVariable UUID id,
            @Valid @RequestBody PlayerRequest request) {
        return playerRepository.findById(id)
                .map(player -> {
                    player.updateFrom(request.toPlayer());
                    return ResponseEntity.ok(playerRepository.save(player));
                })
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deletePlayer(@PathVariable UUID id) {
        return playerRepository.findById(id)
                .map(player -> {
                    if (matchRepository.existsByPlayer1_IdOrPlayer2_Id(id, id)
                            || userRepository.existsByFavorites_Id(id)) {
                        return ResponseEntity.status(HttpStatus.CONFLICT)
                                .body(Map.of("message",
                                        "No se puede borrar un jugador con partidos registrados o guardado como favorito"));
                    }
                    playerRepository.delete(player);
                    return ResponseEntity.noContent().build();
                })
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    public record PlayerRequest(
            @NotBlank(message = "El nombre es obligatorio") String name,
            @NotBlank(message = "El país es obligatorio") String country,
            @NotNull(message = "La fecha de nacimiento es obligatoria") java.time.LocalDate birthDate,
            @NotBlank(message = "La mano hábil es obligatoria") String hand,
            @NotNull(message = "El ranking es obligatorio")
            @Min(value = 1, message = "El ranking debe ser al menos 1") Integer ranking,
            @NotNull(message = "El circuito es obligatorio") Player.Circuit circuit,
            String imageUrl,
            String photoAuthor,
            String photoLicense,
            String photoSource,
            String description) {
        private Player toPlayer() {
            return new Player(name.trim(), country.trim(), birthDate, hand.trim(), ranking, circuit,
                    imageUrl, photoAuthor, photoLicense, photoSource, description);
        }
    }
}
