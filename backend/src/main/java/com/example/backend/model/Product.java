package com.example.backend.model;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Entity
@Setter
@Getter
public class Product {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String title;
    private Double price;
    private Integer quantity;

    // LONG text
    @Column(columnDefinition = "TEXT")   // or @Lob
    private String description;

    // Long URLs
    @Column(name = "image_url", length = 1024)
    private String imageUrl;
}
