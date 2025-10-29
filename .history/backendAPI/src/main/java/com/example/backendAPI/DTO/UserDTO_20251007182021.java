package com.example.backendAPI.DTO;

import java.util.Date;
import java.util.List;

import com.example.backendAPI.domain.Comments;
import com.example.backendAPI.domain.Enrollments;
import com.example.backendAPI.domain.Payments;
import com.example.backendAPI.domain.Teachers;
import com.example.backendAPI.domain.userRoles;

public class UserDTO {
private int id;
private String avatar;
private String name;
private String email;
private String password;
private String phone;
private  Date birthday;
private Teachers teacher;
private List<Enrollments> enrollments;
private List<Payments> payments;
private List<userRoles> userRoles;
private List<Comments> comments;
}
