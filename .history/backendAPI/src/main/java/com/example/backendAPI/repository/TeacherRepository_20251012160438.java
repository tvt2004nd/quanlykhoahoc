package com.example.backendAPI.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.backendAPI.domain.Teachers;
import com.example.backendAPI.domain.Users;

public interface TeacherRepository extends JpaRepository<Teachers, Integer>{
      Optional<Teachers> findByUser(Users user);
        

    // Nếu muốn tìm theo userId trực tiếp
    default Optional<Teachers> findByUserId(Integer userId) {
        Users u = new Users();
        u.setId(userId);
        return findByUser(u);
    }
    default Optional<Teachers> findByEmail(String email){
        Users user = new Users();
        user.setEmail(email);
        return  findByUser(user);
    }
}
