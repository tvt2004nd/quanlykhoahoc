package com.example.backendAPI.controller;

import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import com.example.backendAPI.DTO.LoginRequest;
import com.example.backendAPI.domain.Users;
import com.example.backendAPI.security.CustomUserDetails;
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
    public ResponseEntity< String> registerAccount(@RequestBody Users user) {
        userService.createAccountStudent(user);
        return  ResponseEntity.ok("đăng kí thành công");
    }
    @PostMapping("/auth/login")
        public ResponseEntity<?> login(@RequestBody LoginRequest request) {
            try {
                Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
                );

                CustomUserDetails userDetails = (CustomUserDetails) authentication.getPrincipal();
                String token = jwtTokenProvider.generateToken(userDetails);

                return ResponseEntity.ok(Map.of(
                    "token", token,
                    "email", userDetails.getUsername(),
                    "roles", userDetails.getAuthorities()
                ));
            } catch (Exception e) {
                 e.printStackTrace(); 
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Invalid email or password");
    }
}

    

    
    
    
}
