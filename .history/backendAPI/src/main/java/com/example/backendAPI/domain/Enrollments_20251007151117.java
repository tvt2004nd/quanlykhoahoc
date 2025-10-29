package com.example.backendAPI.domain;

import java.util.Date;

import jakarta.annotation.Generated;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToOne;

@Entity
public class Enrollments {
    @Id 
    @GeneratedValue(strategy=GenerationType.IDENTITY)
    private int id;
    private Date date;
    @ManyToOne
}
