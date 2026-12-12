package com.paginaweb.back.models;

import java.time.LocalDate;
import java.util.UUID;

import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;

@Entity
public class Player {
    public enum Circuit {
        ATP,
        WTA
    }

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    private String name;

    private String country;

    private String description;

    private LocalDate birthDate;

    private String hand;

    private Integer ranking;

    @Enumerated(EnumType.STRING)
    private Circuit circuit;

    private String imageUrl;

    private String photoAuthor;

    private String photoLicense;

    private String photoSource;

    public Player() {
    }

    public Player(String name, String country, LocalDate birthDate, String hand, Integer ranking,
                  Circuit circuit, String imageUrl, String photoAuthor, String photoLicense,
                  String photoSource, String description) {
        this.name = name;
        this.country = country;
        this.birthDate = birthDate;
        this.hand = hand;
        this.ranking = ranking;
        this.circuit = circuit;
        this.imageUrl = imageUrl;
        this.photoAuthor = photoAuthor;
        this.photoLicense = photoLicense;
        this.photoSource = photoSource;
        this.description = description;
    }

    public void updateFrom(Player source) {
        this.name = source.name;
        this.country = source.country;
        this.description = source.description;
        this.birthDate = source.birthDate;
        this.hand = source.hand;
        this.ranking = source.ranking;
        this.circuit = source.circuit;
        this.imageUrl = source.imageUrl;
        this.photoAuthor = source.photoAuthor;
        this.photoLicense = source.photoLicense;
        this.photoSource = source.photoSource;
    }

    public UUID getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public String getCountry() {
        return country;
    }

    public String getDescription() {
        return description;
    }

    public LocalDate getBirthDate() {
        return birthDate;
    }

    public String getHand() {
        return hand;
    }

    public Integer getRanking() {
        return ranking;
    }

    public Circuit getCircuit() {
        return circuit;
    }

    public String getImageUrl() {
        return imageUrl;
    }

    public String getPhotoAuthor() {
        return photoAuthor;
    }

    public String getPhotoLicense() {
        return photoLicense;
    }

    public String getPhotoSource() {
        return photoSource;
    }
}
