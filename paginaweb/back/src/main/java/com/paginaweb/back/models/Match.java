package com.paginaweb.back.models;

import java.time.LocalDate;
import java.util.UUID;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "matches")
public class Match {
    public enum MatchStatus {
        SCHEDULED,
        IN_PROGRESS,
        COMPLETED,
        RETIRED,
        WALKOVER
    }

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "player_one_id", nullable = false)
    private Player player1;

    @ManyToOne(optional = false)
    @JoinColumn(name = "player_two_id", nullable = false)
    private Player player2;

    @ManyToOne
    @JoinColumn(name = "winner_id")
    private Player winner;

    @ManyToOne(optional = false)
    @JoinColumn(name = "tournament_id", nullable = false)
    private Tournament tournament;

    @Column(nullable = false)
    private String round;

    @Column(nullable = false)
    private String score;

    @Column(name = "match_date", nullable = false)
    private LocalDate date;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private MatchStatus status;

    protected Match() {
    }

    public Match(Player player1, Player player2, Player winner, Tournament tournament,
                 String round, String score, LocalDate date, MatchStatus status) {
        this.player1 = player1;
        this.player2 = player2;
        this.winner = winner;
        this.tournament = tournament;
        this.round = round;
        this.score = score;
        this.date = date;
        this.status = status;
    }

    public UUID getId() {
        return id;
    }

    public Player getPlayer1() {
        return player1;
    }

    public Player getPlayer2() {
        return player2;
    }

    public Player getWinner() {
        return winner;
    }

    public Tournament getTournament() {
        return tournament;
    }

    public String getRound() {
        return round;
    }

    public String getScore() {
        return score;
    }

    public LocalDate getDate() {
        return date;
    }

    public MatchStatus getStatus() {
        return status;
    }
}
