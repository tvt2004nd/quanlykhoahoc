package com.example.backendAPI.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.AuthenticatedPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.backendAPI.domain.Courses;
import com.example.backendAPI.service.CourseService;

import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;



@RestController
public class CourseController {
    private final CourseService courseService;
    public CourseController(CourseService courseService) {
        this.courseService = courseService;
    }
    @GetMapping("/teacher/course")
    public ResponseEntity<List<Courses>> getAllCourse() {
        List<Courses> courses = courseService.getAllCourses();
        return ResponseEntity.ok().body(courses);
    }
    @PostMapping("/teacher/add/course")
    public ResponseEntity<String> createCourse(@RequestBody Courses courses ) {
        try{
            courseService.createCourse(courses);
            return ResponseEntity.ok("thêm thành công khóa học");
        }
        catch(Exception e){
            return  ResponseEntity.badRequest().body("lỗi khi thêm khóa học")

        }
        
        return entity;
    }
    
}
