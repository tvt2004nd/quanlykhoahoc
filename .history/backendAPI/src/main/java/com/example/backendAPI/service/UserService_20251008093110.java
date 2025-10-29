package com.example.backendAPI.service;

import java.util.List;
import java.util.Optional;

import org.springframework.boot.autoconfigure.security.SecurityProperties;
import org.springframework.security.core.userdetails.UserDetails;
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
    public List<Users> getAllUser() {
        List<Users> user = userRepository.findAll();
        return user;
    }
    public Users getUserById(int id) {
        return userRepository.findById(id).orElse(null);
    }
    public void deleteUser(int id) {
        userRepository.deleteById(id);
    }
    public void updateUser(int id,Users user) {
        Optional<Users> userOptional = userRepository.findById(id);
        if(userOptional.isPresent()) {
            Users currentUser=userOptional.get();
            userold.setName(user.getName());
            userold.setPassword(user.getPassword());
            userold.setEmail(user.getEmail());
            userold.setPhone(user.getPhone());
            userold.setBirthday(user.getBirthday());
            userold.setAvatar(user.getAvatar());
            userRepository.save(userold);
        }
        else {
            throw new RuntimeException("User not found with id: " + user.getId());
        }
    }
    public User loadUserByUsername(String username) {
       return  userRepository.findByName(username);
        
    }
}
