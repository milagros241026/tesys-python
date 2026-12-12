package com.paginaweb.back.models;

import java.util.UUID;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;

@Entity
public class Tournament {
    public enum Category {
        GRAND_SLAM,
        MASTERS_1000,
        ATP_500,
        ATP_250,
        WTA_1000,
        WTA_500,
        WTA_250,
        WTA_125,
        CHALLENGER
    }

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    private String name;

    private String venue;

    private String country;

    private String city;

    private String surface;

    @Enumerated(EnumType.STRING)
    private Category category;

    private String months;

    private String description;

    public Tournament() {
    }

    public Tournament(String name, String venue, String country, String surface,
                      Category category, String description) {
        this(name, venue, country, surface, category, null, null, description);
    }

    public Tournament(String name, String venue, String country, String surface,
                      Category category, String city, String months, String description) {
        this.name = name;
        this.venue = venue;
        this.country = country;
        this.surface = surface;
        this.category = category;
        this.city = city;
        this.months = months;
        this.description = description;
    }

    public Tournament(String name, String country, String description) {
        this(name, null, country, null, null, null, null, description);
    }

    public void updateFrom(Tournament source) {
        this.name = source.name;
        this.venue = source.venue;
        this.country = source.country;
        this.city = source.city;
        this.surface = source.surface;
        this.category = source.category;
        this.months = source.months;
        this.description = source.description;
    }

    public UUID getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public String getVenue() {
        return venue;
    }

    public String getCountry() {
        return country;
    }

    public String getCity() {
        return city;
    }

    public String getSurface() {
        return surface;
    }

    public Category getCategory() {
        return category;
    }

    public String getMonths() {
        return months;
    }

    public String getDescription() {
        return description;
    }
}


