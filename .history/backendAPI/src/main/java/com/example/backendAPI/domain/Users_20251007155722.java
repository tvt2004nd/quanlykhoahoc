package com.example.backendAPI.domain;

import java.util.Date;
import java.util.List;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "users")
public class Users {
@Id
@GeneratedValue(strategy = GenerationType.IDENTITY)
private int id;
private String avatar;
private String name;
private String email;
private String password;
private String phone;
private  Date birthday;
@OneToOne(mappedBy="user")
private Teachers teacher;
@OneToMany(mappedBy="user")
private List<Enrollments> enrollments;
@OneToMany(mappedBy="user")
private List<Payments> payments;
@OneToMany(mappedBy="user")
private List<userRoles> userRoles;
@OneToMany(mappedBy="user")
private List<Comments> comments;
}
