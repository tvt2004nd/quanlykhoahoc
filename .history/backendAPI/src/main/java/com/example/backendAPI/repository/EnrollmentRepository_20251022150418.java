package com.example.backendAPI.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.example.backendAPI.domain.Courses;
import com.example.backendAPI.domain.Enrollments;
import com.example.backendAPI.domain.Teachers;
import com.example.backendAPI.domain.Users;


@Repository
public interface EnrollmentRepository extends JpaRepository<Enrollments,Integer> {
    List<Enrollments> findByUser(Users user);
    List<Enrollments> findByCourseIn(List<Courses> course);
    Enrollments findByStatus(String status);
    List<Enrollments> findByCourseAndUserAndStatus(Courses course , Users user,String status);
    List<Enrollments> findByUserAndStatus(Users user, String status);
       // Lấy tất cả enrollment của giáo viên theo status
    List<Enrollments> findByCourse_TeacherAndStatus(Teachers teacher, String status);
    List<Enrollments> findByCourse_Teacher_IdAndStatus(Integer teacherId,String status);
    // Đếm số học sinh (đếm enrollment, không distinct)
    Long countByCourse_TeacherAndStatus(Teachers teacher, String status);
}
