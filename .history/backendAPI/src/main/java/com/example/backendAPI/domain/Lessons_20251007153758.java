package com.example.backendAPI.domain;


import java.util.List;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;

@Entity
public class Lessons {
    @Id
    @GeneratedValue(strategy=GenerationType.IDENTITY)
    private int id;
    private String title;
    private String  videoUrl;
    @ManyToOne
    @JoinColumn(name="course_id", nullable=false)
    private Courses course;
    @OneToMany(mappedBy="lesson")
    private List<Qizzs> qizzs;

}
