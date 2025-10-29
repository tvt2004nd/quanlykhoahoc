package com.example.backendAPI.controller;

import java.util.Date;
import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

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
    public ResponseEntity<String> addTeacher(
            @RequestParam("name") String name,
            @RequestParam("email") String email,
            @RequestParam("phone") String phone,
            @RequestParam("birthday") Date birthday,
            @RequestParam("password") String password,
            @RequestParam(value = "avatarFile", required = false) MultipartFile avatarFile
    ) {
        Users user = new Users();
        user.setName(name);
        user.setEmail(email);
        user.setPhone(phone);
        user.setBirthday(birthday);
        user.setPassword(password); // hash trong service createAccountTeacher

        userService.createAccountTeacher(user);

        if (avatarFile != null && !avatarFile.isEmpty()) {
            userService.updateUser(user.getId(), user, avatarFile);
        }

    return ResponseEntity.ok("Tạo tài khoản thành công");
}
// Cập nhật Teacher
@PostMapping("/admin/teachers/{id}")
public ResponseEntity<String> updateTeacher(
        @PathVariable Integer id,
        @RequestParam("name") String name,
        @RequestParam("email") String email,
        @RequestParam("phone") String phone,
        @RequestParam("birthday") Date birthday,
        @RequestParam(value = "introduce", required = false) String introduce,
        @RequestParam(value = "avatarFile", required = false) MultipartFile avatarFile
) {
    Users user = new Users();
    user.setName(name);
    user.setEmail(email);
    user.setPhone(phone);
    user.setBirthday(birthday);

    userService.updateTeacher(id, user, introduce, avatarFile);

    return ResponseEntity.ok("Cập nhật Teacher thành công!");
}

    @DeleteMapping("admin/user/{id}")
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
