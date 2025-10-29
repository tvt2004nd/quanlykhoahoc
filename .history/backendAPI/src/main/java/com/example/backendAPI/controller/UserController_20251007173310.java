package com.example.backendAPI.controller;

import java.util.List;

import org.springframework.web.bind.annotation.RestController;

import com.example.backendAPI.service.UserService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;


@RestController
public class UserController {
    private final UserService userService;
    public UserController(UserService userService) {
        this.userService = userService;
    }
    @GetMapping("/index")
    public String getMethodName(@RequestParam String param) {
        return new String();
    }
    @GetMapping("/admin/users")
    public ResponseEntity<List> getUser() {
        return ;
    }
    
    
}
