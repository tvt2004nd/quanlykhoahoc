package com.example.backendAPI.service;

import org.springframework.boot.autoconfigure.security.SecurityProperties;
import org.springframework.stereotype.Service;

import com.example.backendAPI.domain.Users;
import com.example.backendAPI.repository.UserRepository;

@Service
public class UserService {
    private final UserRepository userRepository;
    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }
    public  void  createUser(Users user) {
        userRepository.save(user);
    }
    public
}
