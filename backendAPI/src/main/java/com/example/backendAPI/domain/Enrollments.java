package com.example.backendAPI.domain;

import java.util.Date;

import org.springframework.format.annotation.DateTimeFormat;

import com.fasterxml.jackson.annotation.JsonBackReference;
import com.fasterxml.jackson.annotation.JsonFormat;
import com.fasterxml.jackson.annotation.JsonManagedReference;
import com.fasterxml.jackson.annotation.JsonProperty;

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
     @DateTimeFormat(pattern = "yyyy-MM-dd") // để nhận từ form hoặc request param
 @JsonFormat(pattern = "yyyy-MM-dd", timezone = "Asia/Ho_Chi_Minh") 
    private Date date;
    private String status;
    @ManyToOne
    @JsonBackReference(value="user-enrollments")
    @JoinColumn(name="user_id", nullable=false)
    private Users user;
    @ManyToOne
    @JsonBackReference(value="course-enrollment")
    @JoinColumn(name="course_id", nullable=false)
    private Courses course;
    @OneToOne
    @JsonManagedReference(value="enrollment-payment")
    private Payments payment;
       @JsonProperty("courseId") // This makes `courseId` appear in JSON
    public Integer getCourseId() {
        return (course != null) ? course.getId() : null; // Assuming Courses has getCourseId()
    }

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

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }
}
