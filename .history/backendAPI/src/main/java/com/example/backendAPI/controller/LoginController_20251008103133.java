package com.example.backendAPI.controller;

import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

import com.example.backendAPI.service.UserService;


@RestController
public class LoginController {
    private final UserService userService;
    public UserController(UserService userService) {
        this.userService = userService;
    }
    @PostMapping("/register")
    public String registerAccount() {
        //TODO: process POST request
        
        
    }
    
}
