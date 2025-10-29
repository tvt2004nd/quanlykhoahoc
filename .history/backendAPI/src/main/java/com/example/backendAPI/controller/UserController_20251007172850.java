package com.example.backendAPI.controller;

import org.springframework.web.bind.annotation.RestController;

import com.example.backendAPI.service.UserService;

@RestController
public class UserController {
    private final UserService userService;
    public UserController(UserService userService) {
        this.userService = userService;
    }
    
}
