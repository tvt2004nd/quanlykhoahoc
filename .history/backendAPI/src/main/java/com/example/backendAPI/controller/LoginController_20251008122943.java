package com.example.backendAPI.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.example.backendAPI.domain.Users;
import com.example.backendAPI.security.CustomUserDetailsService;
import com.example.backendAPI.security.JwtTokenProvider;
import com.example.backendAPI.service.UserService;




@RestController
public class LoginController {

    private final AuthenticationManager authenticationManager;
    private final  CustomUserDetailsService userDetailsService;
    private final JwtTokenProvider jwtTokenProvider; 
    private final UserService userService;
    public LoginController(UserService userService,AuthenticationManager authenticationManage,CustomUserDetailsService userDetailsService,JwtTokenProvider jwtTokenProvider) {
        this.userService = userService;
        this.authenticationManager=authenticationManage;
        this.userDetailsService=userDetailsService;
        this.jwtTokenProvider=jwtTokenProvider;
    }
    @PostMapping("/register")
    public ResponseEntity< String> registerAccount(@RequestParam Users user) {
        userService.createAccountStudent(user);
        return  ResponseEntity.ok("đăng kí thành công");
    }
        

    
    
    
}
