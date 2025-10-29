package com.example.backendAPI.controller;

import java.util.List;

import org.eclipse.angus.mail.iap.Response;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.example.backendAPI.domain.Enrollments;
import com.example.backendAPI.service.EnrollmentService;

import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;



@RestController
public class EnrollmentController {
  private final EnrollmentService enrollmentService;
  public EnrollmentController(EnrollmentService enrollmentService){
    this.enrollmentService=enrollmentService;
  } 
  @GetMapping("/student/enrollment")
  public ResponseEntity<List<Enrollments>> getAllEnrollmentForStudent() {
    List<Enrollments> listEnrollment = enrollmentService.getEnrollmentForStudent();
      return ResponseEntity.ok().body(listEnrollment);
  }
  @PostMapping("/student/create/enrollment/course/{id}")
  public ResponseEntity<?> createEnrollmentByStudent(@RequestBody enrollment,@PathVariable Integer id) {
      try {
          enrollmentService.createEnrollment(enrollment, id);
      } catch (Exception e) {
      }
      

  }
  
  
}
