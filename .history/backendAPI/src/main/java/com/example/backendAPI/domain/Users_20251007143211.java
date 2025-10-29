package com.example.backendAPI.domain;

import java.util.Date;

import org.springframework.boot.autoconfigure.web.WebProperties;

import jakarta.annotation.Generated;
import jakarta.persistence.Entity;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "users")
public class Users {
@Id
@Generated(strategy = GenerationType.IDENTITY)
private int id;
private String avatar;
private String name;
private String email;
private String password;
private String phone;
private  Date birthday;
}
