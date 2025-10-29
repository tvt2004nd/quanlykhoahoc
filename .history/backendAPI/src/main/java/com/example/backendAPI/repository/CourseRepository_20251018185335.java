package com.example.backendAPI.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.backendAPI.domain.Courses;
import com.example.backendAPI.domain.Enrollments;
import com.example.backendAPI.domain.Promotions;
import com.example.backendAPI.domain.Teachers;
import com.example.backendAPI.domain.Users;

public interface CourseRepository extends JpaRepository<Courses, Integer> {
     List<Courses> findByTeacher(Teachers teacher);
     List<Courses> findByStatus(String status);
      List<Courses> findByTeacher_Id(Integer teacherId);
      Courses findByPromotion(Promotions promotion);
      List<Courses> findByUserIdAndEnrollment(Integer userId,Enrollments enrollment); 
}
