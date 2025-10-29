package com.example.backendAPI.controller;

import org.springframework.context.annotation.Bean;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.example.backendAPI.domain.Users;
import com.example.backendAPI.service.UserService;




@RestController
public class LoginController {
    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration configuration) throws Exception {
        return configuration.getAuthenticationManager();
    }

    private final UserService userService;
    public LoginController(UserService userService) {
        this.userService = userService;
    }
    @PostMapping("/register")
    public ResponseEntity< String> registerAccount(@RequestParam Users user) {
        userService.createAccountStudent(user);
        return  ResponseEntity.ok("đăng kí thành công");
    }
    @PostMapping("path")
    public String postMethodName(@RequestBody String entity) {
        //TODO: process POST request
        
        return entity;
    }
    
    
    
}
