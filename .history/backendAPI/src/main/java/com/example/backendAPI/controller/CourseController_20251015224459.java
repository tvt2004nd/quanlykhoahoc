package com.example.backendAPI.controller;

import java.util.List;
import java.util.Optional;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.example.backendAPI.domain.Courses;
import com.example.backendAPI.domain.Promotions;
import com.example.backendAPI.domain.Users;
import com.example.backendAPI.service.CourseService;



@RestController
public class CourseController {

    private final CourseService courseService;
    public CourseController(CourseService courseService) {
        this.courseService = courseService;
    }


    @GetMapping("/teacher/course")
    public ResponseEntity<List<Courses>> getAllCourse() {
        List<Courses> courses = courseService.getCoursesByLoggedInTeacher();
        return ResponseEntity.ok().body(courses);
    }
        // In CourseController.java or add to PromotionController if appropriate
    @GetMapping("/teacher/{teacherId}/courses")
    public ResponseEntity<List<Courses>> getCoursesByTeacherId(@PathVariable Integer teacherId) {
        List<Courses> courses = courseService.findCoursesByTeacherId(teacherId); // You'll need to implement this in CourseService
        return ResponseEntity.ok().body(courses);
    }

    @PostMapping(value = "/teacher/add/course", consumes = "multipart/form-data")
    public ResponseEntity<String> createCourse(
            @RequestParam("name") String name,
            @RequestParam("description") String description,
            @RequestParam("price") Double price,
            @RequestParam("category") String category,
            @RequestPart(value = "imageCourse", required = false) MultipartFile imageCourse) {

        try {
            Courses courses = new Courses();
            courses.setName(name);
            courses.setDescription(description);
            courses.setPrice(price);
            courses.setCategory(category);

            courseService.createCourse(courses, imageCourse);
            return ResponseEntity.ok("Thêm thành công khóa học");
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().body("Lỗi khi thêm khóa học: " + e.getMessage());
        }
    }

    // Cập nhật khóa học (multipart an toàn)
    @PutMapping(value = "/teacher/update/course/{id}", consumes = "multipart/form-data")
    public ResponseEntity<String> updateCourse(
            @PathVariable Integer id,
            @RequestParam("name") String name,
            @RequestParam("description") String description,
            @RequestParam("price") Double price,
            @RequestParam("category") String category,
            @RequestPart(value = "imageCourse", required = false) MultipartFile imageCourse) {

        try {
            Courses updatedCourse = new Courses();
            updatedCourse.setName(name);
            updatedCourse.setDescription(description);
            updatedCourse.setPrice(price);
            updatedCourse.setCategory(category);

            courseService.updateCourse(updatedCourse, id, imageCourse);
            return ResponseEntity.ok("Cập nhật khóa học thành công");
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().body("Lỗi khi cập nhật khóa học: " + e.getMessage());
        }
    }

    // Lấy khóa học theo ID
    @GetMapping("/teacher/course/{id}")
    public ResponseEntity<?> getCourseById(@PathVariable Integer id) {
        try {
            Courses course = courseService.getCourseById(id);
            return ResponseEntity.ok(course);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Lỗi khi lấy khóa học: " + e.getMessage());
        }
    }

    //  Xóa khóa học
    @DeleteMapping("/teacher/course/{id}")
    public ResponseEntity<String> deleteCourse(@PathVariable Integer id) {
        try {
            courseService.deleteCourse(id);
            return ResponseEntity.ok("Xóa khóa học thành công");
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().body("Lỗi khi xóa khóa học: " + e.getMessage());
        }
    }
    @DeleteMapping("/admin/course/{id}")
        public ResponseEntity<String> deleteCourseByAdmin(@PathVariable Integer id) {
        try {
            courseService.deleteCourse(id);
            return ResponseEntity.ok("Xóa khóa học thành công");
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().body("Lỗi khi xóa khóa học: " + e.getMessage());
        }
    }
// lấy danh sách khóa học admin
    @GetMapping("/admin/courses")
    public ResponseEntity<List<Courses>> getCourseAdmin() {
        List<Courses> courses = courseService.getAllCourses(); 
        return ResponseEntity.ok().body(courses); 
    }
    //xác nhận cho phép khóa học hoạt động
    @PostMapping("/admin/confirm/course/{id}")
    public ResponseEntity<String> confirmCourseByAdmin(@PathVariable Integer id) {
        courseService.confirmCourseByAdmin(id);
        
        return ResponseEntity.ok().body("đã xác nhận khóa học");
    }
    // teacher ẩn khóa học
    @PostMapping("/teacher/hidden/course/{id}")
    public ResponseEntity<String> hiddenCourseByTeacher(@PathVariable Integer id){
        courseService.hiddenCourseByTeacher(id);
        return ResponseEntity.ok().body("ẩn khóa học thành công");
    }
    public String postMethodName(@RequestBody String entity) {
        //TODO: process POST request
        
        return entity;
    }
    
    //lấy teacher của khóa học
    @GetMapping("/admin/course/teacher/{courseId}")
    public ResponseEntity<?> getTeacherOfCourse(@PathVariable Integer courseId) {
        Optional<Users> userOpt = courseService.getUserByCourseId(courseId);

        if (userOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body("Không tìm thấy user của teacher cho course ID = " + courseId);
        }

        return ResponseEntity.ok(userOpt.get());
    }

    @GetMapping("/student/course")
    public ResponseEntity<List<Courses>> getCourseForStudent() {
        List<Courses> listCourses = courseService.getCourseForStudent();
        return ResponseEntity.ok().body(listCourses);
    }
    @GetMapping("/student/course/teacher/{courseId}")
    public ResponseEntity<?> getTeacherOfCourseStudent(@PathVariable Integer courseId) {
        Optional<Users> userOpt=courseService.getUserByCourseId(courseId);
                if (userOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body("Không tìm thấy user của teacher cho course ID = " + courseId);
        }

        return ResponseEntity.ok(userOpt.get());

    }
    @GetMapping("/teacher/promotion/course/name")
    public String getNameCourseForPromotion(@RequestBody Promotions promotions) {
        return  courseService.getCourseNameByPromotion(promotions);
    }
    
    

    

}
