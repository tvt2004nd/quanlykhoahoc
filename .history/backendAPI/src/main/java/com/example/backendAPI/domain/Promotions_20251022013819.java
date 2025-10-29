package com.example.backendAPI.domain;

import java.util.Date;

import org.springframework.format.annotation.DateTimeFormat;

import com.fasterxml.jackson.annotation.JsonBackReference;
import com.fasterxml.jackson.annotation.JsonFormat;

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
       private String name;
    private  int  discount_value;
     @DateTimeFormat(pattern = "yyyy-MM-dd") // để nhận từ form hoặc request param
 @JsonFormat(pattern = "yyyy-MM-dd", timezone = "Asia/Ho_Chi_Minh") 
    private Date start_date;
    @DateTimeFormat(pattern = "yyyy-MM-dd") // để nhận từ form hoặc request param
 @JsonFormat(pattern = "yyyy-MM-dd", timezone = "Asia/Ho_Chi_Minh") 
    private Date end_date;
    @OneToOne
    @JsonBackReference(value="course-promotion" )
    @JoinColumn(name="course_id", nullable=true)
    private Courses course;
    public int getId() {
        return id;
    }
    public void setId(int id) {
        this.id = id;
    }
    public int getDiscount_value() {
        return discount_value;
    }
    public void setDiscount_value(int discount_value) {
        this.discount_value = discount_value;
    }
    public Date getStart_date() {
        return start_date;
    }
    public void setStart_date(Date start_date) {
        this.start_date = start_date;
    }
    public Date getEnd_date() {
        return end_date;
    }
    public void setEnd_date(Date end_date) {
        this.end_date = end_date;
    }
    public Courses getCourse() {
        return course;
    }
    public void setCourse(Courses course) {
        this.course = course;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

}
