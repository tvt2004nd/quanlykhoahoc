package com.example.backendAPI.domain;

import java.util.List;

import com.fasterxml.jackson.annotation.JsonBackReference;
import com.fasterxml.jackson.annotation.JsonManagedReference;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OneToOne;

@Entity
public class Teachers {
@Id
@GeneratedValue(strategy=GenerationType.IDENTITY)
private int id;
@Column(columnDefinition = "TEXT")
private String introduce;
@OneToOne   
@JsonBackReference(value="user-teacher")
@JoinColumn(name="user_id", nullable=false)
private Users user;
@OneToMany(mappedBy="teacher")
@JsonManagedReference(value="teacher-course")
private List<Courses> courses;
@OneToMany(mappedBy = "teacher", cascade = CascadeType.ALL)
@JsonManagedReference(value = "teacher-assignment")
private List<LessonAssignments> lessonAssignments;

public int getId() {
    return id;
}
public void setId(int id) {
    this.id = id;
}
public String getIntroduce() {
    return introduce;
}
public void setIntroduce(String introduce) {
    this.introduce = introduce;
}
public Users getUser() {
    return user;
}
public void setUser(Users user) {
    this.user = user;
}
public List<Courses> getCourses() {
    return courses;
}
public void setCourses(List<Courses> courses) {
    this.courses = courses;
}
}
