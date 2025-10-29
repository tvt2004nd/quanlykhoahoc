package com.example.backendAPI.controller;

import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;

import com.example.backendAPI.domain.Users;
import com.example.backendAPI.service.UserService;


@RestController
public class LoginController {
    private final UserService userService;
    public LoginController(UserService userService) {
        this.userService = userService;
    }
    @PostMapping("/register")
    public String registerAccount(@RequestParam Users user) {
        //TODO: process POST request
        
        
    }
    
}
