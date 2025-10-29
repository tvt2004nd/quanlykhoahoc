package com.example.backendAPI.domain;

import java.util.List;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OneToOne;

@Entity
public class Courses {
@Id
@GeneratedValue(strategy=GenerationType.IDENTITY)
private int id;
private String name;
private String description;
private double price;
@ManyToOne
@JoinColumn(name="teacher_id", nullable=false)
private Teachers teacher;
@OneToMany(mappedBy="course")
private List<Enrollments> enrollments;
@OneToOne(mappedBy="course")
private Promotions promotion;
@OneToMany(mappedBy="course")
private List<Lessons> lessons;
@OneToMany(mappedBy="course")
private List<Comments> comments;
}
