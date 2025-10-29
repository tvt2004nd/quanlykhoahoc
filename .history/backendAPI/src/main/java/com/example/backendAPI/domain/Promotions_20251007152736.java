package com.example.backendAPI.domain;

import java.util.Date;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;

@Entity
public class Promotions {
    @Id
    @GeneratedValue(strategy=GenerationType.IDENTITY)
    private int id;
    private  int  discount_value;
    private Date start_date;
    private Date end_date;
    @OneToOne
    @JoinColumn(name="course_id", nullable=false)
    private Courses course;
}
