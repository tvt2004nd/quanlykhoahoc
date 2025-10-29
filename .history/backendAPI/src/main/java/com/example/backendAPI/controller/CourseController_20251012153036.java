package com.example.backendAPI.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.RestController;

import com.example.backendAPI.domain.Courses;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;


@RestController
public class CourseController {
    @GetMapping("/teacher/course")
    public ResponseEntity<List<Courses>> getAllCourse() {
        return new String();
    }
    
}
