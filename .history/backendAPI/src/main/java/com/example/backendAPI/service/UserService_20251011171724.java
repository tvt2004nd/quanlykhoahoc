package com.example.backendAPI.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.example.backendAPI.domain.ResetPasswordToken;
import com.example.backendAPI.domain.Roles;
import com.example.backendAPI.domain.Users;
import com.example.backendAPI.domain.userRoles;
import com.example.backendAPI.repository.ResetPasswordTokenRepository;
import com.example.backendAPI.repository.RoleRepository;
import com.example.backendAPI.repository.UserRepository;
import com.example.backendAPI.repository.UserRoleRepository;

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
       Roles role =roleRepository.findByName("ROLE_TEACHER");
       List<userRoles> uRoles = userRoleRepository.findByRole(role);
       List<Users> teachers= userRepository.findByRoleRoles(uRoles);
       return  teachers;
        
    }
    public Users getUserById(int id) {
        return userRepository.findById(id).orElse(null);
    }
    public void deleteUser(int id) {
        userRepository.deleteById(id);
    }
    public void updateUser(int id,Users userInput) {
        Optional<Users> userOptional = userRepository.findById(id);
        if(userOptional.isPresent()) {
            Users curentUser=userOptional.get();
            curentUser.setName(userInput.getName());
            curentUser.setEmail(userInput.getEmail());
            curentUser.setPhone(userInput.getPhone());
            curentUser.setBirthday(userInput.getBirthday());
            curentUser.setAvatar(userInput.getAvatar());
            userRepository.save(curentUser);
        }
        else {
            throw new RuntimeException("User not found with id: " + userInput.getId());
        }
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
    // cấp tài khoản cho teacher
    public void createAccountTeacher(Users user){
        user.setPassword(passwordEncoder.encode(user.getPassword()));
        userRepository.save(user);
         Roles teacherRole = roleRepository.findByName("ROLE_TEACHER");
        userRoles userRole = new userRoles();
        userRole.setUser(user);
        userRole.setRole(teacherRole);
        userRoleRepository.save(userRole);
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
