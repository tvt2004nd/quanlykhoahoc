package com.example.backendAPI.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.example.backendAPI.domain.Enrollments;
import com.example.backendAPI.service.EnrollmentService;


@RestController
public class EnrollmentController {
  private final EnrollmentService enrollmentService;
  public EnrollmentController(EnrollmentService enrollmentService){
    this.enrollmentService=enrollmentService;
  } 
  @GetMapping("/student/enrollment")
  public ResponseEntity<List<Enrollments>> getAllEnrollmentForStudent() {
      return new String();
  }
  
}
