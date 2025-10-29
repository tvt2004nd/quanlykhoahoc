package com.example.backendAPI.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.example.backendAPI.domain.Teachers;
import com.example.backendAPI.domain.Users;

@Repository
public interface TeacherRepository extends JpaRepository<Teachers, Integer>{
      Optional<Teachers> findByUser(Users user);
       Optional< Teachers> findByUser_Id(Integer userId);

    // Nếu muốn tìm theo userId trực tiếp
    default Optional<Teachers> findByUserId(Integer userId) {
        Users u = new Users();
        u.setId(userId);
        return findByUser(u);
    }
Optional<Teachers> findByUserEmail(String email);
}
