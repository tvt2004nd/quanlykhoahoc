package com.example.backendAPI.service;

import java.util.List;
import java.util.Optional;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import com.example.backendAPI.domain.Courses;
import com.example.backendAPI.domain.Teachers;
import com.example.backendAPI.domain.Users;
import com.example.backendAPI.repository.CourseRepository;
import com.example.backendAPI.repository.TeacherRepository;
import com.example.backendAPI.repository.UserRepository;

@Service
public class CourseService {
    private final CourseRepository courseRepository;
    private final TeacherRepository teacherRepository;
    private final  UserRepository userRepository;
    public CourseService(CourseRepository courseRepository,TeacherRepository teacherRepository,UserRepository userRepository) {
        this.courseRepository = courseRepository;
        this.teacherRepository=teacherRepository;
        this.userRepository=userRepository;
    }
    public  List<Courses> getAllCourses() {
        return courseRepository.findAll();
    }
    public Users getAuthenticatedUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        
        if (authentication == null || !authentication.isAuthenticated() || authentication.getPrincipal().equals("anonymousUser")) {
            return null;
        }
        Object principal = authentication.getPrincipal();

        if (principal instanceof Users) {
            return (Users) principal;
        } else if (principal instanceof org.springframework.security.core.userdetails.UserDetails) {
            String email = ((org.springframework.security.core.userdetails.UserDetails) principal).getUsername();
            return userRepository.findByEmail(email).orElse(null);
        }
        return null; 
    }
    public void  createCourse(Courses courses ,Integer id){
        Optional<Teachers> teachers= teacherRepository.findById(id);
        courses.setTeacher(teachers.get());
        courseRepository.save(courses);
    }
}
