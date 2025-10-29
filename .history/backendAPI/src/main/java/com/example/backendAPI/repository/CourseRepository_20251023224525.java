package com.example.backendAPI.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.example.backendAPI.domain.Courses;
import com.example.backendAPI.domain.Enrollments;
import com.example.backendAPI.domain.Promotions;
import com.example.backendAPI.domain.Teachers;

@Repository
public interface CourseRepository extends JpaRepository<Courses, Integer> {
     List<Courses> findByTeacher(Teachers teacher);
     List<Courses> findByStatus(String status);
      List<Courses> findByTeacher_Id(Integer teacherId);
      Courses findByPromotion(Promotions promotion);
      long countByTeacher_Id(Integer teacherId);
      Courses findByEnrollment(Enrollments enrollments);
     
}
