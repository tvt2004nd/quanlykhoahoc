package com.example.backendAPI.controller;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.example.backendAPI.domain.Users;
import com.example.backendAPI.service.UserService;

@RestController
public class UserController {
    private final UserService userService;
    
    public UserController(UserService userService) {
        this.userService = userService;
    }

    // Lấy danh sách tất cả người dùng
    @GetMapping("/admin/users")
    public List<Users> getAllUser() {
        return userService.getAllUser();
    }

    // Lấy danh sách tất cả giảng viên
    @GetMapping("/admin/users/teachers")
    public List<Users> getAllTeacher() {
        return userService.getAllTeacher();
    }

@PostMapping("/admin/add/teacher")
public ResponseEntity<String> addTeacher(
        @RequestParam("name") String name,
        @RequestParam("email") String email,
        @RequestParam("password") String password,
        @RequestParam(value="phone", required=false) String phone,
        @RequestParam(value="birthday", required=false) String birthday,
        @RequestParam(value="avatarFile", required=false) MultipartFile avatarFile
) throws IOException {

    Users user = new Users();
    user.setName(name);
    user.setEmail(email);
    user.setPassword(password);
    user.setPhone(phone);
    if (birthday != null && !birthday.isEmpty()) {
        user.setBirthday(java.sql.Date.valueOf(birthday));
    }

    // Xử lý avatar
    if (avatarFile != null && !avatarFile.isEmpty()) {
        String folder = "uploads/";
        File dir = new File(folder);
        if (!dir.exists()) dir.mkdirs();

        String filename = System.currentTimeMillis() + "_" + avatarFile.getOriginalFilename();
        Path filepath = Paths.get(folder, filename);
        Files.write(filepath, avatarFile.getBytes());

        user.setAvatar(filename);
    }

    userService.createAccountTeacher(user);
    return ResponseEntity.ok("Tạo tài khoản giảng viên thành công");
}

    // Cập nhật thông tin người dùng (cả giảng viên)
    @PutMapping("/admin/users/{id}")
    public ResponseEntity<String> updateUser(@PathVariable Integer id, @RequestBody Users user) {
        userService.updateUser(id, user);
        return ResponseEntity.ok("Cập nhật thành công");
    }

    // Xóa người dùng
    @DeleteMapping("/admin/user/{id}")
    public ResponseEntity<String> deleteUser(@PathVariable Integer id) {
        userService.deleteUser(id);
        return ResponseEntity.ok("Xóa thành công");
    }

    // Lấy chi tiết người dùng theo ID
    @GetMapping("/admin/user/detail/{id}")
    public ResponseEntity<Users> getUserById(@PathVariable Integer id) {
        Users user = userService.getUserById(id);
        return ResponseEntity.ok(user);
    }
}
