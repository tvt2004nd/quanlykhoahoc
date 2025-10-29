package com.example.backendAPI.service;

import java.nio.file.Files;
import java.nio.file.Paths;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.example.backendAPI.domain.ResetPasswordToken;
import com.example.backendAPI.domain.Roles;
import com.example.backendAPI.domain.Users;
import com.example.backendAPI.domain.userRoles;
import com.example.backendAPI.repository.ResetPasswordTokenRepository;
import com.example.backendAPI.repository.RoleRepository;
import com.example.backendAPI.repository.UserRepository;
import com.example.backendAPI.repository.UserRoleRepository;
import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;

import org.springframework.web.multipart.MultipartFile;
import org.springframework.transaction.annotation.Transactional;
import jakarta.transaction.Transactional;

@Service
public class UserService {
    @Autowired
    private JavaMailSender mailSender;
     @Autowired
    private ResetPasswordTokenRepository tokenRepository;
    private final UserRepository userRepository;
    private final  PasswordEncoder passwordEncoder;
    private  final  UserRoleRepository userRoleRepository;
    private final RoleRepository roleRepository;
    public UserService(UserRepository userRepository,PasswordEncoder passwordEncoder, UserRoleRepository userRoleRepository,RoleRepository roleRepository) {
        this.userRepository = userRepository;
        this.passwordEncoder=passwordEncoder;
        this.userRoleRepository=userRoleRepository;
        this.roleRepository=roleRepository;
    }


    public List<Users> getAllUser() {
        List<Users> user = userRepository.findAll();
        return user;
    }
    public List<Users> getAllTeacher(){

       List<Users> teachers= userRepository.findDistinctByUserRoles_Role_Name("ROLE_TEACHER");
       return  teachers;
        
    }
    public Users getUserById(int id) {
        return userRepository.findById(id).orElse(null);
    }
    public void deleteUser(int id) {
        userRepository.deleteById(id);
    }
   
    // tạo tài khoản cho  học sinh
@Transactional
public void createAccountStudent(Users user){
    user.setPassword(passwordEncoder.encode(user.getPassword()));
    userRepository.save(user);

    Roles studentRole = roleRepository.findByName("ROLE_STUDENT");
    if (studentRole == null) throw new RuntimeException("Student role not found");

    userRoles userRole = new userRoles();
    userRole.setUser(user);
    userRole.setRole(studentRole);
    userRoleRepository.save(userRole);
}

   // thay đổi passw
    public void changePassword(int id, String oldPassword, String newPassword) {
        Users currentUser = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + id));
        if (!passwordEncoder.matches(oldPassword, currentUser.getPassword())) {
            throw new RuntimeException("Old password is incorrect");
        }
        currentUser.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(currentUser);
    }
@Transactional
public void createAccountTeacher(Users user, MultipartFile avatarFile) {
    // Hash password
    user.setPassword(passwordEncoder.encode(user.getPassword()));

    // Xử lý avatar nếu có
    if (avatarFile != null && !avatarFile.isEmpty()) {
        try {
            // Thư mục lưu ảnh (tạo nếu chưa tồn tại)
            String uploadDir = "uploads/";
            File dir = new File(uploadDir);
            if (!dir.exists()) dir.mkdirs();

            // Tạo tên file duy nhất
            String filename = System.currentTimeMillis() + "_" + avatarFile.getOriginalFilename();

            // Lưu file vào server
            Path filePath = Paths.get(uploadDir + filename);
            Files.write(filePath, avatarFile.getBytes());

            // Gán tên file cho user
            user.setAvatar(filename);
        } catch (IOException e) {
            throw new RuntimeException("Lỗi khi lưu avatar: " + e.getMessage());
        }
    }

    // Lưu user vào DB
    userRepository.save(user);

    // Gán role Teacher
    Roles teacherRole = roleRepository.findByName("ROLE_TEACHER");
    if (teacherRole == null) throw new RuntimeException("ROLE_TEACHER chưa tồn tại");

    userRoles userRole = new userRoles();
    userRole.setUser(user);
    userRole.setRole(teacherRole);
    userRoleRepository.save(userRole);
}


// cập nhật Teacher
public void updateUser(int id, Users userInput) {
    Users currentUser = userRepository.findById(id)
        .orElseThrow(() -> new RuntimeException("User not found with id: " + id));

    currentUser.setName(userInput.getName());
    currentUser.setEmail(userInput.getEmail());
    currentUser.setPhone(userInput.getPhone());
    currentUser.setBirthday(userInput.getBirthday());

    // Nếu có avatar mới thì cập nhật
    if (userInput.getAvatar() != null && !userInput.getAvatar().isEmpty()) {
        currentUser.setAvatar(userInput.getAvatar());
    }

    // Nếu có password mới thì hash và cập nhật
    if (userInput.getPassword() != null && !userInput.getPassword().isEmpty()) {
        currentUser.setPassword(passwordEncoder.encode(userInput.getPassword()));
    }

    userRepository.save(currentUser);
}

    public void sendResetEmail(String email) {
        Users user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found with email: " + email));

        // Tạo token ngẫu nhiên và hạn sử dụng 15 phút
        String token = UUID.randomUUID().toString();
        LocalDateTime expiry = LocalDateTime.now().plusMinutes(15);

        // Lưu token vào DB
        ResetPasswordToken resetToken = new ResetPasswordToken(token, expiry, user);
        tokenRepository.save(resetToken);

        // Gửi email chứa link reset
        String resetUrl = "http://localhost:5173/login?token=" + token;

        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(user.getEmail());
        message.setSubject("Tạo Lại Mật Khẩu");
        message.setText("Bấm vào đường link sau để tạo lại mật khẩu: " + resetUrl +
                "\nLưu ý : đường dẫn này chỉ có hiệu lực trong 15 phút.");

        mailSender.send(message);
    }

    // ========================
    // 2️⃣ Reset password
    // ========================
    public void resetPassword(String token, String newPassword) {
        ResetPasswordToken resetToken = tokenRepository.findByToken(token)
                .orElseThrow(() -> new RuntimeException("Invalid or expired token"));

        if (resetToken.getExpiry().isBefore(LocalDateTime.now())) {
            throw new RuntimeException("Token expired");
        }

        Users user = resetToken.getUser();
        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);

        // Xóa token sau khi dùng xong
        tokenRepository.delete(resetToken);
    }

}
