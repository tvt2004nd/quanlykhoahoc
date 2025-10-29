package com.example.backendAPI.domain;

import java.util.List;

import com.fasterxml.jackson.annotation.JsonBackReference;
import com.fasterxml.jackson.annotation.JsonManagedReference;

import jakarta.persistence.CascadeType;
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
public Courses() {
}
private String description;
private double price;
private String category;
private String status;
private String image;

public Courses(int id, String name, String description, double price, String category, String status, String image,
        Teachers teacher, List<Enrollments> enrollments, Promotions promotion, List<Lessons> lessons,
        List<Comments> comments) {
    this.id = id;
    this.name = name;
    this.description = description;
    this.price = price;
    this.category = category;
    this.status = status;
    this.image = image;
    this.teacher = teacher;
    this.enrollments = enrollments;
    this.promotion = promotion;
    this.lessons = lessons;
    this.comments = comments;
}
@ManyToOne
@JsonBackReference(value="teacher-course")
@JoinColumn(name="teacher_id", nullable=false)
private Teachers teacher;

 @OneToMany(mappedBy="course", cascade = CascadeType.ALL, orphanRemoval = true)
    @JsonManagedReference(value="course-enrollment")
    private List<Enrollments> enrollments;

    // --- Promotion ---
    @OneToOne(mappedBy="course", cascade = CascadeType.ALL, orphanRemoval = true)
    @JsonManagedReference(value="course-promotion")
    private Promotions promotion;

    // --- Lessons ---
    @OneToMany(mappedBy="course", cascade = CascadeType.ALL, orphanRemoval = true)
    @JsonManagedReference(value="course-lesson")
    private List<Lessons> lessons;

    // --- Comments ---
        @OneToMany(mappedBy="course", cascade = CascadeType.REMOVE, orphanRemoval = true)
        @JsonManagedReference(value="course-comment")
        private List<Comments> comments;
public int getId() {
    return id;
}
public void setId(int id) {
    this.id = id;
}
public String getName() {
    return name;
}
public void setName(String name) {
    this.name = name;
}
public String getImage() {
    return image;
}
public void setImage(String image) {
    this.image = image;
}
public String getDescription() {
    return description;
}
public void setDescription(String description) {
    this.description = description;
}
public double getPrice() {
    return price;
}
public String getCategory() {
    return category;
}
public void setCategory(String category) {
    this.category = category;
}
public String getStatus() {
    return status;
}
public void setStatus(String status) {
    this.status = status;
}
public void setPrice(double price) {
    this.price = price;
}
public Teachers getTeacher() {
    return teacher;
}
public void setTeacher(Teachers teacher) {
    this.teacher = teacher;
}
public List<Enrollments> getEnrollments() {
    return enrollments;
}
public void setEnrollments(List<Enrollments> enrollments) {
    this.enrollments = enrollments;
}
public Promotions getPromotion() {
    return promotion;
}
public void setPromotion(Promotions promotion) {
    this.promotion = promotion;
}
public List<Lessons> getLessons() {
    return lessons;
}
public void setLessons(List<Lessons> lessons) {
    this.lessons = lessons;
}
public List<Comments> getComments() {
    return comments;
}
public void setComments(List<Comments> comments) {
    this.comments = comments;
}
}
