package com.example.backendAPI.controller;

import java.io.IOException;
import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import com.example.backendAPI.domain.Users;
import com.example.backendAPI.service.UserService;

@RestController
@RequestMapping("/admin")
public class UserController {
    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/users")
    public List<Users> getAllUser() {
        return userService.getAllUser();
    }

    @GetMapping("/users/teachers")
    public List<Users> getAllTeacher() {
        return userService.getAllTeacher();
    }

    @PostMapping("/add/teacher")
    public ResponseEntity<String> addTeacher(
            @RequestParam String name,
            @RequestParam String email,
            @RequestParam String phone,
            @RequestParam String birthday,
            @RequestParam String password,
            @RequestParam(required = false) MultipartFile avatarFile
    ) throws IOException {
        Users user = new Users();
        user.setName(name);
        user.setEmail(email);
        user.setPhone(phone);
        user.setBirthday(java.sql.Date.valueOf(birthday));
        user.setPassword(password);

        userService.createAccountTeacher(user, avatarFile);
        return ResponseEntity.ok("Tạo tài khoản thành công");
    }

    @PutMapping("/users/{id}")
    public ResponseEntity<String> updateTeacher(
            @PathVariable Integer id,
            @RequestParam String name,
            @RequestParam String email,
            @RequestParam String phone,
            @RequestParam String birthday,
            @RequestParam(required = false) MultipartFile avatarFile
    ) throws IOException {
        userService.updateTeacher(id, name, email, phone, birthday, avatarFile);
        return ResponseEntity.ok("Cập nhật thành công");
    }

    @DeleteMapping("/users/{id}")
    public ResponseEntity<String> deleteUser(@PathVariable Integer id) {
        userService.deleteUser(id);
        return ResponseEntity.ok("Xóa thành công");
    }

    @GetMapping("/user/detail/{id}")
    public ResponseEntity<Users> getUserById(@PathVariable Integer id) {
        Users user = userService.getUserById(id);
        return ResponseEntity.ok(user);
    }
}
