package com.example.backendAPI.service;

import java.nio.file.Files;
import java.nio.file.Path;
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
       // Vì bạn không muốn dùng DTO, chúng ta sẽ cần đảm bảo thông tin introduce được tải cùng.
       // Nếu teacherDetails là LAZY, bạn có thể cần truy cập nó ở đây để kích hoạt tải dữ liệu.
       // Hoặc thêm fetch join vào repository nếu bạn muốn tối ưu.
       // For now, let's assume direct access will load it if @OneToOne is properly configured.
       teachers.forEach(user -> {
           // Kích hoạt lazy loading nếu teacherDetails là LAZY
           if (user.getTeacherDetails() != null) {
               user.getTeacherDetails().getIntroduce(); // Chỉ cần truy cập để kích hoạt tải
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
            String uploadDir = "uploads/";
            Files.createDirectories(Paths.get(uploadDir));
            String filename = System.currentTimeMillis() + "_" + avatarFile.getOriginalFilename();
            Path filePath = Paths.get(uploadDir, filename);
            avatarFile.transferTo(filePath.toFile());
            user.setAvatar(filename);
        } catch (Exception e) {
            throw new RuntimeException("Lỗi upload ảnh: " + e.getMessage());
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
                String uploadDir = "uploads/";
                Files.createDirectories(Paths.get(uploadDir));
                String filename = System.currentTimeMillis() + "_" + avatarFile.getOriginalFilename();
                Path filePath = Paths.get(uploadDir, filename);
                avatarFile.transferTo(filePath.toFile());
                user.setAvatar(filename);
            } catch (Exception e) {
                throw new RuntimeException("Lỗi upload ảnh: " + e.getMessage());
            }
        }
        userRepository.save(user); // Lưu thông tin User đã cập nhật

        // Cập nhật introduce trong bảng Teachers HOẶC tạo mới nếu chưa tồn tại
        Teachers teacher = teacherRepository.findByUser(user).orElse(null);

        if (teacher == null) {
            // Nếu không tìm thấy bản ghi Teachers, hãy tạo mới
            teacher = new Teachers();
            teacher.setUser(user);
            teacher.setIntroduce(""); // Mặc định rỗng khi tạo mới
        }

        if (introduce != null) { // Chỉ cập nhật nếu introduce được cung cấp
            teacher.setIntroduce(introduce);
        }
        teacherRepository.save(teacher); // Lưu bản ghi Teachers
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
    // Hash password và lưu user
    user.setPassword(passwordEncoder.encode(user.getPassword()));
    userRepository.save(user);

    // Gán role Teacher
    Roles teacherRole = roleRepository.findByName("ROLE_TEACHER");
    if (teacherRole == null) throw new RuntimeException("Teacher role not found");

    userRoles userRole = new userRoles();
    userRole.setUser(user);
    userRole.setRole(teacherRole);
    userRoleRepository.save(userRole);

    // Tạo bản ghi Teachers
    Teachers teacher = new Teachers();
    teacher.setUser(user);
    teacher.setIntroduce(""); // mặc định rỗng
    teacherRepository.save(teacher);

    // Upload avatar nếu có
    if (avatarFile != null && !avatarFile.isEmpty()) {
        updateUser(user.getId(), user, avatarFile);
    }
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