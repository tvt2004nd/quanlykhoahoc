package com.example.backendAPI.domain;

import java.util.List;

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
private String introduce;
@OneToOne
@JoinColumn(name="user_id", nullable=false)
private Users user;
@OneToMany(mappedBy="teacher")
private List<Courses> courses;
}
