package com.example.backendAPI.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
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
    try {
        List<Enrollments> listEnrollment = enrollmentService.getEnrollmentForStudent();
        return ResponseEntity.ok().body(listEnrollment);
    } catch (RuntimeException e) {
        // Handle cases where the user is not found or other runtime issues
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(null); // Or provide a specific error message
    }
  }

  @PostMapping("/student/create/enrollment/course/{id}")
  public ResponseEntity<?> createEnrollmentByStudent(@RequestBody Enrollments enrollment,@PathVariable Integer id) {
      try {
          enrollmentService.createEnrollment(enrollment, id);
          return  ResponseEntity.ok().body("Tạo thành công đơn đăng kí.");
      } catch (RuntimeException e) { // Catch RuntimeException specifically
        return  ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage()); // Return the error message from service
      }
    }

    @PostMapping("/student/cancel/enrollment/{id}")
    public ResponseEntity<?> cancelEnrollment(@PathVariable Integer id){
        try{
            enrollmentService.cancelEnrollment(id);
            return ResponseEntity.ok().body("Hủy thành công đăng kí khóa học " + id);
        }
        catch(RuntimeException e){ // Catch RuntimeException specifically
            return  ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage()); // Return the error message from service
        }
    }

    @GetMapping("/teacher/enrollment")
    public ResponseEntity<List<Enrollments>> getEnrollmentForTeacher() {
        try {
            List<Enrollments> lisEn=enrollmentService.getEnrollmentForTeacher();
            return ResponseEntity.ok().body(lisEn);
        } catch (RuntimeException e) {
          return  ResponseEntity.status(HttpStatus.BAD_REQUEST).body(null); // Or e.getMessage()
        }
    }

    @GetMapping("/admin/enrollment")
    public ResponseEntity<List<Enrollments>> getMethodName(@RequestParam(required = false) String param) { // Made param optional
        try {
            return  ResponseEntity.ok().body(enrollmentService.getEnrollmentForAdmin());
        } catch (RuntimeException e) {
          return  ResponseEntity.status(HttpStatus.BAD_REQUEST).body(null); // Or e.getMessage()
        }
    }
}