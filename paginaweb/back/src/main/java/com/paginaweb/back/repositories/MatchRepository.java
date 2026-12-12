package com.paginaweb.back.repositories;

import java.util.List;
import java.util.UUID;

import org.springframework.data.jpa.repository.Query;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.paginaweb.back.models.Match;

@Repository
public interface MatchRepository extends JpaRepository<Match, UUID> {
    @Query("""
            select m from Match m
            where (m.player1.id = :a and m.player2.id = :b)
               or (m.player1.id = :b and m.player2.id = :a)
            order by m.date desc
            """)
    List<Match> findHeadToHead(@Param("a") UUID a, @Param("b") UUID b);

    boolean existsByPlayer1_IdOrPlayer2_Id(UUID player1Id, UUID player2Id);
}

