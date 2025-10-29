package com.example.backendAPI.domain;

import java.util.Date;

import jakarta.annotation.Generated;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "users")
public class Users {
@Id
@Generated(value = Generation)
private int id;
private String avatar;
private String name;
private String email;
private String password;
private String phone;
private  Date birthday;
}
