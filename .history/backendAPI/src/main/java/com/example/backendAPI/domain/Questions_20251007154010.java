package com.example.backendAPI.domain;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;

@Entity
public class Questions {
    @Id
    @GeneratedValue(strategy=GenerationType.IDENTITY)
    private int id;
    private String questionText;
    private String optionA;
    private String optionB;
    private String optionC;
    private String optionD;
    private String correctOption;
    @ManyToOne
    @JoinColumn(name="quiz_id", nullable=false)
    private Qizzs quiz;
}
