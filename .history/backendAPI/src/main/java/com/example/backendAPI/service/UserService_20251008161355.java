package com.example.backendAPI.service;

import java.util.List;
import java.util.Optional;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.example.backendAPI.domain.Roles;
import com.example.backendAPI.domain.Users;
import com.example.backendAPI.domain.userRoles;
import com.example.backendAPI.repository.RoleRepository;
import com.example.backendAPI.repository.UserRepository;
import com.example.backendAPI.repository.UserRoleRepository;

import jakarta.annotation.PostConstruct;
import jakarta.transaction.Transactional;

@Service
public class UserService {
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
    @PostConstruct
public void testPassword() {
    Users u = userRepository.findByEmail("student1@example.com").orElse(null);
    if(u != null) {
        System.out.println("Hash từ DB: " + u.getPassword());
        System.out.println("Match 123456? " + passwordEncoder.matches("123456", u.getPassword()));
    }
}
}
