package com.example.backendAPI.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.backendAPI.domain.Teachers;
import com.example.backendAPI.domain.Users;

public interface TeacherRepository extends JpaRepository<Teachers, Integer>{
      Optional<Teachers> findByUser(Users user);
          Teachers findByUser(Users user);

    // Nếu muốn tìm theo userId trực tiếp
    default Teachers findByUserId(Integer userId) {
        Users u = new Users();
        u.setUserId(userId);
        return findByUser(u);
    }
}
