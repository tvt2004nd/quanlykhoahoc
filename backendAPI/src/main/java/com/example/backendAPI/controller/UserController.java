package com.example.backendAPI.controller;

import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.TimeZone;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.example.backendAPI.domain.Teachers;
import com.example.backendAPI.domain.Users;
import com.example.backendAPI.service.UserService;

@RestController
public class UserController {
    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    // Lấy tất cả user
    @GetMapping("/admin/users")
    public List<Users> getAllUser() {
        return userService.getAllUser();
    }

    // Lấy tất cả teacher
    @GetMapping("/admin/users/teachers")
    public List<Users> getAllTeacher() {
        return userService.getAllTeacher();
    }
        @GetMapping("/admin/users/students")
    public List<Users> getAllStudent() {
        return userService.getAllStudent();
    }
    
       @GetMapping("teacher/me")
    public ResponseEntity<?> getCurrentTeacher() { 
        try {
            Users user = userService.getAuthenticatedUser();

            if (user == null) {

                return ResponseEntity.status(401).body("Unauthorized: No authenticated user found.");
            }
            if (!userService.isTeacher(user)) {
                return ResponseEntity.status(403).body("Forbidden: Authenticated user is not a teacher.");
            }

            // Lấy info từ bảng Teachers
            Map<String, Object> data = new HashMap<>();
            data.put("name", user.getName());
            data.put("avatar", user.getAvatar() != null && !user.getAvatar().trim().isEmpty()
                    ? "http://localhost:8080/uploads/" + user.getAvatar()
                    : "https://via.placeholder.com/40/007bff/ffffff?text=AV");
            data.put("introduce", userService.getIntroduce(user));

            return ResponseEntity.ok(data);

        } catch (Exception e) {
            // Catch any unexpected exceptions and return a 500 status
            System.err.println("Error in getCurrentTeacher: " + e.getMessage()); // Log the error on the server
            return ResponseEntity.status(500).body("Internal Server Error: " + e.getMessage());
        }
    }
    @GetMapping("student/me")
    public ResponseEntity<?> getCurrentStudent() {
        try {
            Users user = userService.getAuthenticatedUser();

            if (user == null) {
                return ResponseEntity.status(401).body("Unauthorized: No authenticated user found.");
            }

            // Optional: Re-check role, though SecurityConfig should already restrict access
            // Assuming you have a similar isStudent method in UserService, or just check roles directly
            if (!userService.isStudent(user)) { // You'll need to implement isStudent in UserService
                return ResponseEntity.status(403).body("Forbidden: Authenticated user is not a student.");
            }

            // For a student, we might just return the user's basic info
            Map<String, Object> data = new HashMap<>();
            data.put("id", user.getId());
            data.put("name", user.getName());
            data.put("email", user.getEmail());
            data.put("phone", user.getPhone());
            data.put("birthday", user.getBirthday());
            data.put("avatar", user.getAvatar() != null && !user.getAvatar().trim().isEmpty()
                    ? "http://localhost:8080/uploads/" + user.getAvatar()
                    : "https://www.google.com/url?sa=i&url=https%3A%2F%2Fsignalvnoise.com%2Fposts%2F3104-behind-the-scenes-reinventing-our-default-profile-pictures&psig=AOvVaw3nXT1-3ekZBPtQsbFcug9r&ust=1761093374050000&source=images&cd=vfe&opi=89978449&ved=0CBUQjRxqFwoTCKCFopmGtJADFQAAAAAdAAAAABAy"); // Default for student

            return ResponseEntity.ok(data);

        } catch (Exception e) {
            System.err.println("Error in getCurrentStudent: " + e.getMessage());
            return ResponseEntity.status(500).body("Internal Server Error: " + e.getMessage());
        }
    }

    // Thêm mới teacher 
    @PostMapping("/admin/add/teacher")
    public ResponseEntity<String> addTeacher(
            @RequestParam("name") String name,
            @RequestParam("email") String email,
            @RequestParam("phone") String phone,
            @RequestParam("birthday") @DateTimeFormat(pattern = "yyyy-MM-dd") Date birthday,
            @RequestParam("password") String password,
            @RequestParam(value = "avatarFile", required = false) MultipartFile avatarFile
    ) {
        Users user = new Users();
        user.setName(name);
        user.setEmail(email);
        user.setPhone(phone);
        user.setBirthday(birthday);
        user.setPassword(password);

        userService.createTeacherAccount(user, avatarFile);

        return ResponseEntity.ok("Tạo tài khoản Teacher thành công");
    }


    // Cập nhật teacher
    @PutMapping("/admin/teachers/{userId}") // URL vẫn dùng {userId} nhưng tên biến rõ ràng hơn
    public ResponseEntity<String> updateTeacher(
            @PathVariable Integer userId, // Đây là userId của teacher
            @RequestParam("name") String name,
            @RequestParam("email") String email,
            @RequestParam("phone") String phone,
            @RequestParam(value = "birthday", required = false) @DateTimeFormat(pattern = "yyyy-MM-dd") Date birthday,
            @RequestParam(value = "introduce", required = false) String introduce,
            @RequestParam(value = "avatarFile", required = false) MultipartFile avatarFile
    ) {
        // Tạo một đối tượng Users để truyền thông tin cập nhật
        Users userUpdates = new Users();
        userUpdates.setName(name);
        userUpdates.setEmail(email);
        userUpdates.setPhone(phone);
        userUpdates.setBirthday(birthday);

        // Gọi service để cập nhật cả User và Teacher introduce
        userService.updateTeacherByUserId(userId, userUpdates, introduce, avatarFile);

        return ResponseEntity.ok("Cập nhật Teacher thành công!");
    }

    // Xóa user
    @DeleteMapping("/admin/user/{id}")
    public ResponseEntity<String> deleteUser(@PathVariable Integer id) {
        userService.deleteUser(id);
        return ResponseEntity.ok("Xóa thành công");
    }

    // Lấy chi tiết user theo id
    @GetMapping("/admin/user/detail/{id}")
    public ResponseEntity<Users> getUserById(@PathVariable Integer id) {
        Users user = userService.getUserById(id);
        return ResponseEntity.ok().body(user);
    }
     @GetMapping("/student/profile")
    public ResponseEntity<Users> getProfileForStudent() {
        Users currentUser = userService.getUserLogined(); 
        return ResponseEntity.ok(currentUser);
    }
     @PostMapping("/student/{stdId}/changePassword")
        public ResponseEntity<String> changePasswordByStudent(
            @PathVariable Integer stdId,
            @RequestParam String oldPass,
            @RequestParam String newPass) { 

            try {
                userService.changePassword(stdId, oldPass, newPass);
                return ResponseEntity.ok().body("thay đổi pass thành công");
            } catch (RuntimeException e) {
                // Xử lý lỗi (ví dụ: mật khẩu cũ sai, không tìm thấy người dùng)
                return ResponseEntity.badRequest().body(e.getMessage());
            }
    }
    // Cập nhật thông tin profile của sinh viên (tên, sđt, ngày sinh, avatar)
    @PutMapping("/student/update/{userId}/profile") 
    public ResponseEntity<?> updateStudentProfile(
            @PathVariable int userId,
            @RequestParam String name, 
            @RequestParam String phone,
            @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") Date birthday,
            @RequestParam(value = "avatarFile", required = false) MultipartFile avatarFile) { // Thêm avatarFile
        
        try {
            Users userInput = new Users(); 
            userInput.setName(name); 
            userInput.setPhone(phone);
            userInput.setBirthday(birthday);
            
            // Gọi phương thức dịch vụ đã được sửa đổi
            userService.updateUserProfile(userId, userInput, avatarFile); // Truyền avatarFile
            
            return ResponseEntity.ok().body("Cập nhật hồ sơ sinh viên thành công!");
            
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body("Lỗi cập nhật: " + e.getMessage());
            
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body("Lỗi hệ thống không xác định.");
        }
    }
        @GetMapping("/teacher/students")
    public ResponseEntity<List<Users>> getAllStudentsForTeacher() {
        List<Users> students = userService.getAllStudentsForTeacher();
        return ResponseEntity.ok(students);
    }
        @GetMapping("/teacher/students/count")
    public ResponseEntity<Long> countStudentsForTeacher() {
        Long count = userService.countStudentsForTeacher();
        return ResponseEntity.ok(count);
    }
    @GetMapping("/teacher/profile")
    public ResponseEntity<?> getProfile() {
        Users user = userService.getUserLogined();
        String introduce = userService.getIntroduce(user);

        // *** ĐÃ CẬP NHẬT: Định dạng thủ công ngày sinh ***
        String formattedBirthday = null;
        if (user.getBirthday() != null) {
            SimpleDateFormat sdf = new SimpleDateFormat("yyyy-MM-dd");
            sdf.setTimeZone(TimeZone.getTimeZone("Asia/Ho_Chi_Minh"));
            formattedBirthday = sdf.format(user.getBirthday()); // Trả về chuỗi "YYYY-MM-DD"
        }

        Map<String, Object> response = new HashMap<>();
        response.put("id", user.getId());
        response.put("name", user.getName());
        response.put("email", user.getEmail());
        response.put("phone", user.getPhone());
        response.put("birthday", formattedBirthday); // Đã là chuỗi "YYYY-MM-DD"
        response.put("avatar", user.getAvatar());
        response.put("introduce", introduce);

        return ResponseEntity.ok(response);
    }

@PutMapping("/teacher/profile/user-info")
public ResponseEntity<?> updateUserInfo(@RequestBody Map<String, Object> payload) {
        Users currentUser = userService.getUserLogined();

        // Lấy các giá trị từ payload
        String name = (String) payload.get("name");
        String phone = (String) payload.get("phone");
        String birthdayStr = (String) payload.get("birthday");

        Users updatedUser = new Users();
        updatedUser.setName(name);
        updatedUser.setPhone(phone);

        if (birthdayStr != null && !birthdayStr.isBlank()) {
            try {
                SimpleDateFormat sdf = new SimpleDateFormat("yyyy-MM-dd");
                Date birthday = sdf.parse(birthdayStr);
                updatedUser.setBirthday(birthday);
            } catch (Exception e) {
                throw new RuntimeException("Sai định dạng ngày tháng. Định dạng hợp lệ là yyyy-MM-dd");
            }
        }

        userService.updateUserPersonalInfo(currentUser.getId(), updatedUser);
        return ResponseEntity.ok("Cập nhật thông tin cá nhân thành công!");
    }

            @PutMapping(value = "/teacher/profile/introduce", consumes = "text/plain")
      public ResponseEntity<?> updateIntroduce(@RequestBody String introduce) {
    Teachers updated = userService.updateIntroduce(introduce);
    return ResponseEntity.ok(updated);
}


    // 🔹 Cập nhật Avatar (giữ nguyên cách cũ với RequestPart)
    @PutMapping("/teacher/profile/avatar") // Endpoint riêng cho avatar
    public ResponseEntity<?> updateAvatar(@RequestPart("avatarFile") MultipartFile avatarFile) {
            Users currentUser = userService.getUserLogined();
            userService.updateUserAvatar(currentUser.getId(), avatarFile);
            return ResponseEntity.ok("Cập nhật ảnh đại diện thành công!");
        }

    // 🔹 Đổi mật khẩu
    @PutMapping("/teacher/change-password")
    public ResponseEntity<?> changePassword(
            @RequestParam String oldPassword,
            @RequestParam String newPassword) {

        Users currentUser = userService.getUserLogined();
       userService.changePassword(currentUser.getId(), oldPassword, newPassword);

        return ResponseEntity.ok("Đổi mật khẩu thành công!");
    }
}
