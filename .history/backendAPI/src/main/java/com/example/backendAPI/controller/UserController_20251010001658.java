package com.example.backendAPI.controller;

import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;

import com.example.backendAPI.service.UserService;


@RestController
public class UserController {
    private UserService userService;
    
    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/admin/user")
    public Users getAllUser() {
        return  userService.getAllUser();
    }
    
}
