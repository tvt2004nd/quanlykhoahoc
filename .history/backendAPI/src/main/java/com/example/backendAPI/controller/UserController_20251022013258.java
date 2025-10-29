package com.example.backendAPI.controller;

import java.util.Date;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.text.SimpleDateFormat;
import java.util.TimeZone;
import java.util.stream.Collectors;

import org.springframework.format.annotation.DateTimeFormat;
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
import com.example.backendAPI.domain.Teachers; // Cần import Teachers để xử lý mối quan hệ
import com.example.backendAPI.service.UserService;
// Không cần import ObjectMapper khi dùng cách này

@RestController
public class UserController {
    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    // --- Helper method để định dạng Date thành chuỗi UTC ---
    private String formatDateToUTCString(Date date) {
        if (date == null) {
            return null;
        }
        SimpleDateFormat dateFormat = new SimpleDateFormat("yyyy-MM-dd");
        dateFormat.setTimeZone(TimeZone.getTimeZone("UTC"));
        return dateFormat.format(date);
    }

    // --- Helper method để chuyển đổi Users entity thành Map ---
    // Phương thức này sẽ xử lý việc ánh xạ các trường của Users và Teachers
    private Map<String, Object> convertUserToMap(Users user) {
        if (user == null) {
            return null;
        }
        Map<String, Object> userMap = new HashMap<>();
        userMap.put("id", user.getId());
        userMap.put("avatar", user.getAvatar() != null && !user.getAvatar().trim().isEmpty()
                                ? "http://localhost:8080/uploads/" + user.getAvatar()
                                : "https://via.placeholder.com/40/007bff/ffffff?text=AV"); // Default avatar cho danh sách
        userMap.put("name", user.getName());
        userMap.put("email", user.getEmail());
        userMap.put("phone", user.getPhone());
        userMap.put("birthday", formatDateToUTCString(user.getBirthday())); // Định dạng ngày sinh

        // Xử lý mối quan hệ Teacher nếu có
        if (user.getTeacher() != null) {
            Teachers teacher = user.getTeacher();
            Map<String, Object> teacherMap = new HashMap<>();
            teacherMap.put("id", teacher.getId());
            teacherMap.put("introduce", teacher.getIntroduce());
            // Có thể thêm các trường khác của Teacher nếu cần
            userMap.put("teacher", teacherMap);
        } else {
            userMap.put("teacher", null);
        }
        
        // Các danh sách (Enrollments, Payments, UserRoles, Comments) sẽ KHÔNG được bao gồm
        // để tránh vòng lặp hoặc dữ liệu quá lớn, trừ khi bạn muốn ánh xạ thủ công.
        // Ví dụ nếu muốn bao gồm payments:
        // if (user.getPayments() != null && !user.getPayments().isEmpty()) {
        //     userMap.put("payments", user.getPayments().stream()
        //         .map(payment -> {
        //             Map<String, Object> paymentMap = new HashMap<>();
        //             paymentMap.put("id", payment.getId());
        //             paymentMap.put("amount", payment.getAmount());
        //             paymentMap.put("paymentDate", formatDateToUTCString(payment.getPaymentDate()));
        //             return paymentMap;
        //         }).collect(Collectors.toList()));
        // }
        
        return userMap;
    }

    // Lấy tất cả user
    @GetMapping("/admin/users")
    public List<Map<String, Object>> getAllUser() { // Thay đổi kiểu trả về
        List<Users> users = userService.getAllUser();
        return users.stream()
                    .map(this::convertUserToMap) // Chuyển đổi từng Users sang Map
                    .collect(Collectors.toList());
    }

    // Lấy tất cả teacher
    @GetMapping("/admin/users/teachers")
    public List<Map<String, Object>> getAllTeacher() { // Thay đổi kiểu trả về
        List<Users> teachers = userService.getAllTeacher();
        // Cần đảm bảo rằng các Users trong danh sách này là teacher và có đối tượng teacher hợp lệ
        return teachers.stream()
                       .filter(user -> userService.isTeacher(user)) // Lọc chỉ các user là teacher
                       .map(this::convertUserToMap) // Chuyển đổi từng Users sang Map
                       .collect(Collectors.toList());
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

            // Trả về Map<String, Object> với các thông tin của Teacher
            Map<String, Object> data = new HashMap<>();
            data.put("name", user.getName());
            data.put("avatar", user.getAvatar() != null && !user.getAvatar().trim().isEmpty()
                    ? "http://localhost:8080/uploads/" + user.getAvatar()
                    : "https://via.placeholder.com/40/007bff/ffffff?text=AV");
            data.put("introduce", userService.getIntroduce(user));
            // Các trường khác của user (như birthday) không được trả về trong endpoint này, nên không cần format Date

            return ResponseEntity.ok(data);

        } catch (Exception e) {
            System.err.println("Error in getCurrentTeacher: " + e.getMessage());
            return ResponseEntity.status(500).body("Internal Server Error: " + e.getMessage());
        }
    }

    @GetMapping("student/me")
    public ResponseEntity<Map<String, Object>> getCurrentStudent() { // Thay đổi kiểu trả về
        try {
            Users user = userService.getAuthenticatedUser();

            if (user == null) {
                return ResponseEntity.status(401).body(new HashMap<String, Object>() {{ put("message", "Unauthorized"); }});
            }

            if (!userService.isStudent(user)) {
                return ResponseEntity.status(403).body(new HashMap<String, Object>() {{ put("message", "Forbidden: Authenticated user is not a student."); }});
            }

            // Trả về Map<String, Object> cho sinh viên
            Map<String, Object> data = new HashMap<>();
            data.put("id", user.getId());
            data.put("name", user.getName());
            data.put("email", user.getEmail());
            data.put("phone", user.getPhone());
            data.put("birthday", formatDateToUTCString(user.getBirthday())); // Định dạng ngày sinh
            data.put("avatar", user.getAvatar() != null && !user.getAvatar().trim().isEmpty()
                    ? "http://localhost:8080/uploads/" + user.getAvatar()
                    : "https://www.google.com/url?sa=i&url=https%3A%2F%2Fsignalvnoise.com%2Fposts%2F3104-behind-the-scenes-reinventing-our-default-profile-pictures&psig=AOvVaw3nXT1-3ekZBPQsbFcug9r&ust=1761093374050000&source=images&cd=vfe&opi=89978449&ved=0CBUQjRxqFwoTCKCFopmGtJADFQAAAAAdAAAAABAy"); // Default for student

            return ResponseEntity.ok(data);

        } catch (Exception e) {
            System.err.println("Error in getCurrentStudent: " + e.getMessage());
            return ResponseEntity.status(500).body(new HashMap<String, Object>() {{ put("error", "Internal Server Error: " + e.getMessage()); }});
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
    public ResponseEntity<Map<String, Object>> getUserById(@PathVariable Integer id) { // Thay đổi kiểu trả về
        Users user = userService.getUserById(id);
        if (user == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok().body(convertUserToMap(user)); // Chuyển đổi Users sang Map
    }

    @GetMapping("/student/profile")
    public ResponseEntity<Map<String, Object>> getProfileForStudent() { // Thay đổi kiểu trả về
        Users currentUser = userService.getUserLogined(); 
        if (currentUser == null) {
            return ResponseEntity.status(401).body(new HashMap<String, Object>() {{ put("message", "Unauthorized"); }});
        }
        return ResponseEntity.ok(convertUserToMap(currentUser)); // Chuyển đổi Users sang Map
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