package com.example.backendAPI.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import com.example.backendAPI.domain.Users;
import com.example.backendAPI.service.UserService;




@RestController
public class UserController {
    private UserService userService;
    
    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/admin/users")
    public List<Users> getAllUser() {
        return  userService.getAllUser();
    }
    @GetMapping("/admin/users/teachers")
    public List<Users> getAllTeacher() {
        return  userService.getAllTeacher();
    }
    @PostMapping("/admin/add/teacher")
    public ResponseEntity<String> addTeacher(@RequestBody Users user) {
        userService.createAccountTeacher(user);
        return ResponseEntity.ok("Tạo tài khoản thành công");
    }

    @DeleteMapping("/admin/user/{id}")
    public  ResponseEntity <String> deleteUser(@PathVariable Integer id){
        userService.deleteUser(id);
        return ResponseEntity.ok("xóa thành công ");
    }
    @GetMapping("/admin/user/detail/{id}")
    public ResponseEntity <Users> getUserById(@PathVariable Integer id) {
        Users user = userService.getUserById(id);
        return ResponseEntity.ok().body(user);
    }
    
}
