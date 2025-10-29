package com.example.backendAPI.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.example.backendAPI.domain.Courses;
import com.example.backendAPI.service.CourseService;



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
    @PostMapping(value = "/teacher/add/course", consumes = "multipart/form-data")
    public ResponseEntity<String> createCourse(
            @RequestPart("course") Courses courses,
            @RequestPart(value = "imageCourse", required = false) MultipartFile imageCourse) {
        try {
            courseService.createCourse(courses, imageCourse);
            return ResponseEntity.ok("Thêm thành công khóa học");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Lỗi khi thêm khóa học: " + e.getMessage());
        }
    }
    @PutMapping(value = "/teacher/update/course/{id}", consumes = "multipart/form-data")
    public ResponseEntity<String> updateCourse(
            @PathVariable Integer id,
            @RequestPart("course") Courses updatedCourse,
            @RequestPart(value = "imageCourse", required = false) MultipartFile imageCourse) {
        try {
            courseService.updateCourse(updatedCourse, id, imageCourse);
            return ResponseEntity.ok("Cập nhật khóa học thành công");
        } catch (Exception e) {
            return ResponseEntity
                    .badRequest()
                    .body("Lỗi khi cập nhật khóa học: " + e.getMessage());
        }
    }
    // Lấy thông tin khóa học theo ID
    @GetMapping("/teacher/course/{id}")
    public ResponseEntity<?> getCourseById(@PathVariable Integer id) {
        try {
            Courses course = courseService.getCourseById(id);
            return ResponseEntity.ok(course);
        } catch (Exception e) {
            return ResponseEntity
                    .badRequest()
                    .body("Lỗi khi lấy khóa học: " + e.getMessage());
        }
    }

    // Xóa khóa học theo ID
    @DeleteMapping("/teacher/course/{id}")
    public ResponseEntity<String> deleteCourse(@PathVariable Integer id) {
        try {
            courseService.deleteCourse(id);
            return ResponseEntity.ok("Xóa khóa học thành công");
        } catch (Exception e) {
            return ResponseEntity
                    .badRequest()
                    .body("Lỗi khi xóa khóa học: " + e.getMessage());
        }
    }

    
}
