package com.example.backendAPI.domain;

import java.util.Date;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToOne;

@Entity
public class Payments {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int id;
    private Date date;
    private double amount;
    private String method;
    @ManyToOne
    @JoinColumn(name="user_id", nullable=false)
    private Users user;
    @OneToOne
    @JoinColumn(name="enrollment_id", nullable=false)
    private Enrollments enrollment;
}
