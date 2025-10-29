package com.example.backendAPI.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.example.backendAPI.domain.Users;
import com.example.backendAPI.service.UserService;

import org.springframework.web.bind.annotation.GetMapping;

import com.example.backendAPI.DTO.LoginRequest;



@RestController
public class LoginController {
    private final UserService userService;
    public LoginController(UserService userService) {
        this.userService = userService;
    }
    @PostMapping("/register")
    public ResponseEntity< String> registerAccount(@RequestParam Users user) {
        userService.createAccountStudent(user);
        return  ResponseEntity.ok("đăng kí thành công");
    }
    @GetMapping("/login")
    public ResponseEntity <String> getMethodName(@RequestParam LoginRequest request) {
        
    }
    
    
}
