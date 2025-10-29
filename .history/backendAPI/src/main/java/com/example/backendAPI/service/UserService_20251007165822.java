package com.example.backendAPI.service;

import org.springframework.stereotype.Service;

import com.example.backendAPI.repository.UserRepository;

@Service
public class UserService {
    private final UserRepository userRepository;
    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }
    
}
