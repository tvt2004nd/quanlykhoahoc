package com.example.backendAPI.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.example.backendAPI.domain.Courses;
import com.example.backendAPI.repository.CourseRepository;

@Service
public class CourseService {
    private final CourseRepository courseRepository;
    public CourseService(CourseRepository courseRepository) {
        this.courseRepository = courseRepository;
    }
    public  List<Courses> getAllCourses() {
        return courseRepository.findAll();
    }
    public void 
}
