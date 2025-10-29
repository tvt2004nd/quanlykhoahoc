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
public class Enrollments {
    @Id 
    @GeneratedValue(strategy=GenerationType.IDENTITY)
    private int id;
    private Date date;
    @ManyToOne
    @JoinColumn(name="user_id", nullable=false)
    private Users user;
    @ManyToOne
    @JoinColumn(name="course_id", nullable=false)
    private Courses course;
    @OneToOne(mappedBy="enrollment")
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
}
