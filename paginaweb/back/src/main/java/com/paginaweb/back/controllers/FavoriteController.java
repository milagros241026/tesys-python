package com.paginaweb.back.controllers;

import java.util.Comparator;
import java.util.List;
import java.util.UUID;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.paginaweb.back.models.AppUser;
import com.paginaweb.back.models.Player;
import com.paginaweb.back.repositories.PlayerRepository;
import com.paginaweb.back.repositories.UserRepository;

@RestController
@RequestMapping("/api/me/favorites")
public class FavoriteController {
    private final UserRepository userRepository;
    private final PlayerRepository playerRepository;

    public FavoriteController(UserRepository userRepository, PlayerRepository playerRepository) {
        this.userRepository = userRepository;
        this.playerRepository = playerRepository;
    }

    @GetMapping
    @Transactional(readOnly = true)
    public ResponseEntity<List<FavoritePlayerResponse>> getFavorites(
            @AuthenticationPrincipal UserDetails principal) {
        List<FavoritePlayerResponse> favorites = getUser(principal).getFavorites().stream()
                .sorted(Comparator.comparing(Player::getName, String.CASE_INSENSITIVE_ORDER))
                .map(FavoritePlayerResponse::from)
                .toList();
        return ResponseEntity.ok(favorites);
    }

    @PutMapping("/{playerId}")
    @Transactional
    public ResponseEntity<Void> addFavorite(
            @AuthenticationPrincipal UserDetails principal,
            @PathVariable UUID playerId) {
        AppUser user = getUser(principal);
        Player player = playerRepository.findById(playerId).orElse(null);
        if (player == null) {
            return ResponseEntity.notFound().build();
        }

        user.addFavorite(player);
        userRepository.save(user);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/{playerId}")
    @Transactional
    public ResponseEntity<Void> removeFavorite(
            @AuthenticationPrincipal UserDetails principal,
            @PathVariable UUID playerId) {
        AppUser user = getUser(principal);
        Player player = playerRepository.findById(playerId).orElse(null);
        if (player == null) {
            return ResponseEntity.notFound().build();
        }

        user.removeFavorite(player);
        userRepository.save(user);
        return ResponseEntity.noContent().build();
    }

    private AppUser getUser(UserDetails principal) {
        return userRepository.findByUsername(principal.getUsername())
                .orElseThrow(() -> new UsernameNotFoundException("Usuario autenticado no encontrado"));
    }

    public record FavoritePlayerResponse(
            UUID id,
            String name,
            String country,
            Integer ranking,
            Player.Circuit circuit,
            String imageUrl) {
        private static FavoritePlayerResponse from(Player player) {
            return new FavoritePlayerResponse(
                    player.getId(),
                    player.getName(),
                    player.getCountry(),
                    player.getRanking(),
                    player.getCircuit(),
                    player.getImageUrl());
        }
    }
}
