package com.example.backendAPI.domain;


import java.util.List;

import com.fasterxml.jackson.annotation.JsonBackReference;
import com.fasterxml.jackson.annotation.JsonManagedReference;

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
    @JsonBackReference(value="lesson-course")
    @JoinColumn(name="course_id", nullable=false)
    private Courses course;
    @OneToMany(mappedBy="lesson")
    @JsonManagedReference(value="lesson-qizz")
    private List<Qizzs> qizzs;
    public int getId() {
        return id;
    }
    public void setId(int id) {
        this.id = id;
    }
    public String getTitle() {
        return title;
    }
    public void setTitle(String title) {
        this.title = title;
    }
    public String getVideoUrl() {
        return videoUrl;
    }
    public void setVideoUrl(String videoUrl) {
        this.videoUrl = videoUrl;
    }
    public Courses getCourse() {
        return course;
    }
    public void setCourse(Courses course) {
        this.course = course;
    }
    public List<Qizzs> getQizzs() {
        return qizzs;
    }
    public void setQizzs(List<Qizzs> qizzs) {
        this.qizzs = qizzs;
    }

}
