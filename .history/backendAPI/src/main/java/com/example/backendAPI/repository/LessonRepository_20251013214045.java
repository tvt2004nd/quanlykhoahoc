package com.example.backendAPI.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.backendAPI.domain.Courses;
import com.example.backendAPI.domain.Lessons;

public interface LessonRepository extends JpaRepository<Lessons, Integer> {
     List<Lessons> findByCourse_Id(Integer courseId);
      List<Lessons> findByCourse(Courses course);
}
