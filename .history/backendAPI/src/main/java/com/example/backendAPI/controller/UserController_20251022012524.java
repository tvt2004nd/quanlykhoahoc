package com.example.backendAPI.controller;

import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.HashMap;
import java.util.List;
import java.util.Map; // Thêm import này
import java.util.TimeZone; // Thêm import này

import org.springframework.format.annotation.DateTimeFormat; // Thêm import này nếu dùng stream, hiện tại không dùng trực tiếp trong code này
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.example.backendAPI.domain.Users;
import com.example.backendAPI.service.UserService;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.SerializationFeature; // Thêm import này

@RestController
public class UserController {
    private final UserService userService;
    // ObjectMapper được inject để dùng nếu cần, nhưng chúng ta sẽ tạo customObjectMapper trong các method
    private final ObjectMapper defaultObjectMapper; 

    // Constructor đã cập nhật để nhận ObjectMapper
    public UserController(UserService userService, ObjectMapper defaultObjectMapper) {
        this.userService = userService;
        this.defaultObjectMapper = defaultObjectMapper;
    }

    // --- Helper method để tạo ObjectMapper tùy chỉnh ---
    // (Để tránh lặp lại code trong mỗi endpoint)
    private ObjectMapper createCustomObjectMapperForDateSerialization() {
        ObjectMapper customObjectMapper = new ObjectMapper();
        customObjectMapper.disable(SerializationFeature.WRITE_DATES_AS_TIMESTAMPS);
        SimpleDateFormat dateFormat = new SimpleDateFormat("yyyy-MM-dd");
        dateFormat.setTimeZone(TimeZone.getTimeZone("UTC")); 
        customObjectMapper.setDateFormat(dateFormat);
        return customObjectMapper;
    }

    // Lấy tất cả user
    @GetMapping("/admin/users")
    public ResponseEntity<String> getAllUser() { // Thay đổi kiểu trả về thành String
        List<Users> users = userService.getAllUser();
        
        ObjectMapper customObjectMapper = createCustomObjectMapperForDateSerialization();

        try {
            String jsonOutput = customObjectMapper.writeValueAsString(users);
            return ResponseEntity.ok()
                                 .header("Content-Type", "application/json")
                                 .body(jsonOutput);
        } catch (Exception e) {
            System.err.println("Error serializing users list: " + e.getMessage());
            return ResponseEntity.status(500).body("Internal Server Error: " + e.getMessage());
        }
    }

    // Lấy tất cả teacher
    @GetMapping("/admin/users/teachers")
    public ResponseEntity<String> getAllTeacher() { // Thay đổi kiểu trả về thành String
        List<Users> teachers = userService.getAllTeacher();

        ObjectMapper customObjectMapper = createCustomObjectMapperForDateSerialization();

        try {
            String jsonOutput = customObjectMapper.writeValueAsString(teachers);
            return ResponseEntity.ok()
                                 .header("Content-Type", "application/json")
                                 .body(jsonOutput);
        } catch (Exception e) {
            System.err.println("Error serializing teachers list: " + e.getMessage());
            return ResponseEntity.status(500).body("Internal Server Error: " + e.getMessage());
        }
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

            // Lấy info từ bảng Teachers - Sử dụng Map để trả về dữ liệu tùy chỉnh, không cần đổi sang String
            Map<String, Object> data = new HashMap<>();
            data.put("name", user.getName());
            data.put("avatar", user.getAvatar() != null && !user.getAvatar().trim().isEmpty()
                    ? "http://localhost:8080/uploads/" + user.getAvatar()
                    : "https://via.placeholder.com/40/007bff/ffffff?text=AV");
            data.put("introduce", userService.getIntroduce(user));

            // Ở đây trả về Map<String, Object> nên ObjectMapper mặc định của Spring sẽ xử lý
            // Nếu muốn date trong 'user' cũng đúng định dạng, bạn sẽ phải tự copy các trường
            // hoặc cấu hình ObjectMapper toàn cục.
            // Trong trường hợp này, vì bạn đã trả về Map với các trường cụ thể,
            // và 'birthday' không nằm trong Map này, nên không cần customObjectMapper ở đây.
            return ResponseEntity.ok(data);

        } catch (Exception e) {
            System.err.println("Error in getCurrentTeacher: " + e.getMessage());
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

            if (!userService.isStudent(user)) {
                return ResponseEntity.status(403).body("Forbidden: Authenticated user is not a student.");
            }

            // Đối với student, chúng ta trả về các trường cụ thể của user
            Map<String, Object> data = new HashMap<>();
            data.put("id", user.getId());
            data.put("name", user.getName());
            data.put("email", user.getEmail());
            data.put("phone", user.getPhone());
            
            // Xử lý định dạng ngày sinh cho Map này bằng SimpleDateFormat
            if (user.getBirthday() != null) {
                SimpleDateFormat dateFormat = new SimpleDateFormat("yyyy-MM-dd");
                dateFormat.setTimeZone(TimeZone.getTimeZone("UTC")); // Đặt múi giờ UTC
                data.put("birthday", dateFormat.format(user.getBirthday()));
            } else {
                data.put("birthday", null);
            }

            data.put("avatar", user.getAvatar() != null && !user.getAvatar().trim().isEmpty()
                    ? "http://localhost:8080/uploads/" + user.getAvatar()
                    : "https://www.google.com/url?sa=i&url=https%3A%2F%2Fsignalvnoise.com%2Fposts%2F3104-behind-the-scenes-reinventing-our-default-profile-pictures&psig=AOvVaw3nXT1-3ekZBPQsbFcug9r&ust=1761093374050000&source=images&cd=vfe&opi=89978449&ved=0CBUQjRxqFwoTCKCFopmGtJADFQAAAAAdAAAAABAy"); // Default for student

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
    @PostMapping("/admin/teachers/{userId}") 
    public ResponseEntity<String> updateTeacher(
            @PathVariable Integer userId, 
            @RequestParam("name") String name,
            @RequestParam("email") String email,
            @RequestParam("phone") String phone,
            @RequestParam(value = "birthday", required = false) @DateTimeFormat(pattern = "yyyy-MM-dd") Date birthday,
            @RequestParam(value = "introduce", required = false) String introduce,
            @RequestParam(value = "avatarFile", required = false) MultipartFile avatarFile
    ) {
        Users userUpdates = new Users();
        userUpdates.setName(name);
        userUpdates.setEmail(email);
        userUpdates.setPhone(phone);
        userUpdates.setBirthday(birthday);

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
    public ResponseEntity<String> getUserById(@PathVariable Integer id) { // Thay đổi kiểu trả về thành String
        Users user = userService.getUserById(id);
        if (user == null) {
            return ResponseEntity.notFound().build();
        }
        
        ObjectMapper customObjectMapper = createCustomObjectMapperForDateSerialization();

        try {
            String jsonOutput = customObjectMapper.writeValueAsString(user);
            return ResponseEntity.ok()
                                 .header("Content-Type", "application/json")
                                 .body(jsonOutput);
        } catch (Exception e) {
            System.err.println("Error serializing user detail: " + e.getMessage());
            return ResponseEntity.status(500).body("Internal Server Error: " + e.getMessage());
        }
    }

    @GetMapping("/student/profile")
    public ResponseEntity<String> getProfileForStudent() { // Thay đổi kiểu trả về thành String
        Users currentUser = userService.getUserLogined(); 
        if (currentUser == null) {
            return ResponseEntity.status(401).body("Unauthorized: No authenticated user found.");
        }

        ObjectMapper customObjectMapper = createCustomObjectMapperForDateSerialization();

        try {
            String jsonOutput = customObjectMapper.writeValueAsString(currentUser);
            return ResponseEntity.ok()
                                 .header("Content-Type", "application/json")
                                 .body(jsonOutput);
        } catch (Exception e) {
            System.err.println("Error serializing student profile: " + e.getMessage());
            return ResponseEntity.status(500).body("Internal Server Error: " + e.getMessage());
        }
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
            @RequestParam(value = "avatarFile", required = false) MultipartFile avatarFile) {
        
        try {
            Users userInput = new Users(); 
            userInput.setName(name); 
            userInput.setPhone(phone);
            userInput.setBirthday(birthday);
            
            userService.updateUserProfile(userId, userInput, avatarFile);
            
            return ResponseEntity.ok().body("Cập nhật hồ sơ sinh viên thành công!");
            
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body("Lỗi cập nhật: " + e.getMessage());
            
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body("Lỗi hệ thống không xác định.");
        }
    }
}