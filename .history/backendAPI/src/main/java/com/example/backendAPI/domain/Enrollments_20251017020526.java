package com.example.backendAPI.domain;

import java.util.Date;

import com.fasterxml.jackson.annotation.JsonBackReference;
import com.fasterxml.jackson.annotation.JsonFormat;
import com.fasterxml.jackson.annotation.JsonManagedReference;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToOne;

@Entity
public class Enrollments {
    @Id 
    @GeneratedValue(strategy=GenerationType.IDENTITY)
    private int id;
    @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd")
    private Date date;
    private String stastus;
    @ManyToOne
    @JsonBackReference(value="user-enrollments")
    @JoinColumn(name="user_id", nullable=false)
    private Users user;
    @ManyToOne
    @JsonBackReference(value="course-enrollment")
    @JoinColumn(name="course_id", nullable=false)
    private Courses course;
    @OneToOne(mappedBy="enrollment")
    @JsonManagedReference(value="enrollment-payment")
    private Payments payment;
    public int getId() {
        return id;
    }
    public void setId(int id) {
        this.id = id;
    }
    public Date getDate() {
        return date;
    }
    public void setDate(Date date) {
        this.date = date;
    }
    public Users getUser() {
        return user;
    }
    public void setUser(Users user) {
        this.user = user;
    }
    public Courses getCourse() {
        return course;
    }
    public void setCourse(Courses course) {
        this.course = course;
    }
    public Payments getPayment() {
        return payment;
    }
    public void setPayment(Payments payment) {
        this.payment = payment;
    }

    public String getStastus() {
        return stastus;
    }

    public void setStastus(String stastus) {
        this.stastus = stastus;
    }
}
