package com.example.backendAPI.controller;

import java.util.List;
import java.util.Map;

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
    List<Enrollments> listEnrollment = enrollmentService.getEnrollmentForStudent();
      return ResponseEntity.ok().body(listEnrollment);
  }
    @PostMapping("/student/create/enrollment/course/{id}")
    public ResponseEntity<?> createEnrollmentByStudent(
            @RequestBody Map<String, Object> data,
            @PathVariable Integer id) {
        try {
            enrollmentService.createEnrollmentFromMap(data, id);
            return ResponseEntity.ok().body("Tạo thành công đơn đăng ký");
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().body("Lỗi khi tạo đơn đăng ký: " + e.getMessage());
        }
    }
    @PostMapping("/student/cancel/enrollment/{id}")
    public ResponseEntity<?> cancelEnrollment(@PathVariable Integer id){
        try{
            enrollmentService.cancelEnrollment(id);
            return ResponseEntity.ok().body("hủy thành công đăng kí khóa học "+id);
        }
        catch(Exception e){
            return  ResponseEntity.badRequest().body("lỗi trong quá trình hủy");
        }
    }
    @GetMapping("/teacher/enrollment")
    public ResponseEntity<List<Enrollments>> getEnrollmentForTeacher() {
        try {
            List<Enrollments> lisEn=enrollmentService.getEnrollmentForTeacher();
            return ResponseEntity.ok().body(lisEn);
        } catch (Exception e) {
          return  ResponseEntity.badRequest().build();
        }
    }
    @GetMapping("/admin/enrollment")
    public ResponseEntity<List<Enrollments>> getMethodName(@RequestParam String param) {
        try {
            return  ResponseEntity.ok().body(enrollmentService.getEnrollmentForAdmin());
        } catch (Exception e) {
          return  ResponseEntity.badRequest().build();
        }
    }
    
    

  
  
  
}
