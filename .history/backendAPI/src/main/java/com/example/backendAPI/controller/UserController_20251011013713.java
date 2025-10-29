package com.example.backendAPI.controller;

import java.util.List;

import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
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
@PostMapping(value = "/admin/add/teacher", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
public ResponseEntity<String> addTeacher(@ModelAttribute Users user, @RequestParam(name="avatar", required=false) MultipartFile avatar) {
    // nếu bạn dùng @ModelAttribute, Spring sẽ bind các field name, email, password, phone, birthday từ form
    if (avatar != null && !avatar.isEmpty()) {
        // xử lý lưu file: lưu vào filesystem, cloud, hoặc lưu bytes vào DB
        String filename = fileService.store(avatar); // bạn implement
        user.setAvatar(filename); // lưu tên file hoặc url vào db
    }
    userService.createAccountTeacher(user);
    return ResponseEntity.ok("tạo tài khoản thành công");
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
