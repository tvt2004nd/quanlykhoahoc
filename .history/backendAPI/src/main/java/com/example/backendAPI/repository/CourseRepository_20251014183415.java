package com.example.backendAPI.repository;

import java.util.List;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import com.example.backendAPI.domain.Courses;
import com.example.backendAPI.domain.Teachers;

public interface CourseRepository extends JpaRepository<Courses, Integer> {
     List<Courses> findByTeacher(Teachers teacher);
    @Override
    @EntityGraph(attributePaths = {"teacher"})
    List<Courses> findAll(); // 👈 tự động JOIN FETCH teacher
}
