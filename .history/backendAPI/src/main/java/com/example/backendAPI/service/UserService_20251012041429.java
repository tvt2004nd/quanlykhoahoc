package com.example.backendAPI.service;

import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value; // <-- THÊM DÒNG NÀY
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.example.backendAPI.domain.ResetPasswordToken;
import com.example.backendAPI.domain.Roles;
import com.example.backendAPI.domain.Teachers;
import com.example.backendAPI.domain.Users;
import com.example.backendAPI.domain.userRoles;
import com.example.backendAPI.repository.ResetPasswordTokenRepository;
import com.example.backendAPI.repository.RoleRepository;
import com.example.backendAPI.repository.TeacherRepository;
import com.example.backendAPI.repository.UserRepository;
import com.example.backendAPI.repository.UserRoleRepository;

import jakarta.transaction.Transactional;

@Service
public class UserService {
    @Autowired
    private JavaMailSender mailSender;
    @Autowired
    private TeacherRepository teacherRepository;
     @Autowired
    private ResetPasswordTokenRepository tokenRepository;
    private final UserRepository userRepository;
    private final  PasswordEncoder passwordEncoder;
    private  final  UserRoleRepository userRoleRepository;
    private final RoleRepository roleRepository;

    @Value("${file.upload-dir}") // <-- INJECT ĐƯỜNG DẪN TỪ application.properties
    private String uploadDir;

    public UserService(UserRepository userRepository,PasswordEncoder passwordEncoder, UserRoleRepository userRoleRepository,RoleRepository roleRepository) {
        this.userRepository = userRepository;
        this.passwordEncoder=passwordEncoder;
        this.userRoleRepository=userRoleRepository;
        this.roleRepository=roleRepository;
    }


    public List<Users> getAllUser() {
        return userRepository.findAll();
    }

    public List<Users> getAllTeacher(){
       List<Users> teachers= userRepository.findDistinctByUserRoles_Role_Name("ROLE_TEACHER");
       // Kích hoạt lazy loading cho teacherDetails nếu cần
       teachers.forEach(user -> {
           if (user.getTeacher() != null) {
               user.getTeacher().getIntroduce();
           }
       });
       return teachers;
    }

    public Users getUserById(int id) {
        return userRepository.findById(id).orElse(null);
    }
    public void deleteUser(int id) {
        userRepository.deleteById(id);
    }
//lấy teacher
       public Users getAuthenticatedUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        
        // Check if authentication is present and not anonymous
        if (authentication == null || !authentication.isAuthenticated() || authentication.getPrincipal().equals("anonymousUser")) {
            return null; // No user authenticated
        }

        // The principal can be directly your Users object if CustomUserDetailsService returns it,
        // or Spring Security's User object. We need to handle both cases.
        Object principal = authentication.getPrincipal();

        if (principal instanceof Users) {
            // If your CustomUserDetailsService is configured to return your Users entity directly
            return (Users) principal;
        } else if (principal instanceof org.springframework.security.core.userdetails.UserDetails) {
            // If CustomUserDetailsService returns Spring Security's UserDetails (or a subclass)
            String email = ((org.springframework.security.core.userdetails.UserDetails) principal).getUsername();
            return userRepository.findByEmail(email).orElse(null);
        }
        return null; // Should not happen if a user is authenticated
    }

    // check user có role teacher
public boolean isTeacher(Users user) {
    if (user == null) return false; // Add null check for safety
    return userRoleRepository.findByUserId(user.getId())
            .stream()
            .anyMatch(ur -> ur.getRole().getName().equalsIgnoreCase("ROLE_TEACHER"));
}

public String getIntroduce(Users user){
    if (user == null) return null; // Add null check for safety
    Optional<Teachers> teachers = teacherRepository.findByUser(user);
    return teachers.map(Teachers::getIntroduce).orElse(null); // Use map/orElse to avoid NullPointerException
}

    public boolean isStudent(Users user) {
        if (user == null) return false;
        return userRoleRepository.findByUserId(user.getId())
                .stream()
                .anyMatch(ur -> ur.getRole().getName().equalsIgnoreCase("ROLE_STUDENT"));
    }

@Transactional
public void updateUser(int userId, Users userInput, MultipartFile avatarFile) {
    Users user = userRepository.findById(userId)
        .orElseThrow(() -> new RuntimeException("User not found"));

    user.setName(userInput.getName());
    user.setEmail(userInput.getEmail());
    user.setPhone(userInput.getPhone());
    user.setBirthday(userInput.getBirthday());

    if (avatarFile != null && !avatarFile.isEmpty()) {
        try {
            // Sử dụng đường dẫn từ cấu hình
            Path uploadPath = Paths.get(uploadDir);
            Files.createDirectories(uploadPath); // Tạo thư mục nếu chưa tồn tại

            String filename = System.currentTimeMillis() + "_" + avatarFile.getOriginalFilename();
            Path filePath = uploadPath.resolve(filename); // Kết hợp đường dẫn thư mục và tên file
            avatarFile.transferTo(filePath.toFile());
            user.setAvatar(filename);
        } catch (Exception e) {
            // Đã sửa để truyền exception gốc, giúp debug dễ hơn
            throw new RuntimeException("Lỗi upload ảnh: " + e.getMessage(), e);
        }
    }

    userRepository.save(user);
}

// Cập nhật thông tin Teacher (cả introduce)
    @Transactional
    public void updateTeacherByUserId(int userId, Users userUpdates, String introduce, MultipartFile avatarFile) {
        Users user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User (Teacher) not found with id: " + userId));

        // Cập nhật thông tin User trực tiếp trong đối tượng 'user' đã tải
        user.setName(userUpdates.getName());
        user.setEmail(userUpdates.getEmail());
        user.setPhone(userUpdates.getPhone());
        user.setBirthday(userUpdates.getBirthday());

        // Xử lý upload avatar
        if (avatarFile != null && !avatarFile.isEmpty()) {
            try {
                Path uploadPath = Paths.get(uploadDir); // <-- SỬ DỤNG uploadDir ĐÃ INJECT
                Files.createDirectories(uploadPath);
                String filename = System.currentTimeMillis() + "_" + avatarFile.getOriginalFilename();
                Path filePath = uploadPath.resolve(filename);
                avatarFile.transferTo(filePath.toFile());
                user.setAvatar(filename);
            } catch (Exception e) {
                throw new RuntimeException("Lỗi upload ảnh: " + e.getMessage(), e);
            }
        }
        userRepository.save(user); // Lưu thông tin User đã cập nhật

        // Cập nhật introduce trong bảng Teachers HOẶC tạo mới nếu chưa tồn tại
        Teachers teacher = teacherRepository.findByUser(user).orElse(null);

        if (teacher == null) {
            teacher = new Teachers();
            teacher.setUser(user);
            teacher.setIntroduce("");
        }

        if (introduce != null) {
            teacher.setIntroduce(introduce);
        }
        teacherRepository.save(teacher);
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
public void createTeacherAccount(Users user, MultipartFile avatarFile) {
    user.setPassword(passwordEncoder.encode(user.getPassword()));
    userRepository.save(user);

    Roles teacherRole = roleRepository.findByName("ROLE_TEACHER");
    if (teacherRole == null) throw new RuntimeException("Teacher role not found");

    userRoles userRole = new userRoles();
    userRole.setUser(user);
    userRole.setRole(teacherRole);
    userRoleRepository.save(userRole);

    Teachers teacher = new Teachers();
    teacher.setUser(user);
    teacher.setIntroduce("");
    teacherRepository.save(teacher);

    // Upload avatar nếu có
    if (avatarFile != null && !avatarFile.isEmpty()) {
        try {
            Path uploadPath = Paths.get(uploadDir); // <-- SỬ DỤNG uploadDir ĐÃ INJECT
            Files.createDirectories(uploadPath);
            String filename = System.currentTimeMillis() + "_" + avatarFile.getOriginalFilename();
            Path filePath = uploadPath.resolve(filename);
            avatarFile.transferTo(filePath.toFile());
            user.setAvatar(filename);
        } catch (Exception e) {
            throw new RuntimeException("Lỗi upload ảnh trong createTeacherAccount: " + e.getMessage(), e);
        }
        userRepository.save(user); // Lưu user một lần nữa để cập nhật avatar
    }
}


    public void sendResetEmail(String email) {
        Users user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found with email: " + email));

        String token = UUID.randomUUID().toString();
        LocalDateTime expiry = LocalDateTime.now().plusMinutes(15);

        ResetPasswordToken resetToken = new ResetPasswordToken(token, expiry, user);
        tokenRepository.save(resetToken);

        String resetUrl = "http://localhost:5173/login?token=" + token;

        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(user.getEmail());
        message.setSubject("Tạo Lại Mật Khẩu");
        message.setText("Bấm vào đường link sau để tạo lại mật khẩu: " + resetUrl +
                "\nLưu ý : đường dẫn này chỉ có hiệu lực trong 15 phút.");
        
        mailSender.send(message);
    }

    public void resetPassword(String token, String newPassword) {
        ResetPasswordToken resetToken = tokenRepository.findByToken(token)
                .orElseThrow(() -> new RuntimeException("Invalid or expired token"));

        if (resetToken.getExpiry().isBefore(LocalDateTime.now())) {
            throw new RuntimeException("Token expired");
        }

        Users user = resetToken.getUser();
        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);

        tokenRepository.delete(resetToken);
    }

}