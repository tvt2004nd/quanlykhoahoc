package com.example.backendAPI.controller;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.example.backendAPI.domain.Courses;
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
        Optional<Users> userOpt = courseService.getUserByCourseId(courseId);
        if (userOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body("Không tìm thấy user của teacher cho course ID = " + courseId);
        }

        Users user = userOpt.get();

        // Chỉ trả về thông tin cần thiết
        Map<String, Object> response = new HashMap<>();
        response.put("userId", user.getId());
        response.put("fullName", user.getName());
        response.put("email", user.getEmail());

        return ResponseEntity.ok(response);
    }

        @GetMapping("/student/course/{id}") // Ensure this path is correct as used in frontend
    public ResponseEntity<?> getActivatedCourseByIdForStudent(@PathVariable Integer id) {
        try {
            Courses course = courseService.getActivatedCourseByIdForStudent(id);
            return ResponseEntity.ok(course);
        } catch (RuntimeException e) { // Catch the specific RuntimeException from service
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Lỗi khi lấy khóa học cho sinh viên: " + e.getMessage());
        }
    }

@GetMapping("/student/course/bought")
public ResponseEntity<List<Courses>> getCourseBuyByStudent() {
    try {
        List<Courses> courses = courseService.getListCourseForStudentBought();
        return ResponseEntity.ok(courses);
    } catch (RuntimeException e) {
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build(); // nếu user chưa login
    } catch (Exception e) {
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
    }
}

     @GetMapping("teacher/students/{userId}/courses")
    public ResponseEntity<?> getCoursesStudentBoughtForTeacher(@PathVariable Integer userId) {
        List<Courses> courses = courseService.getListCourseStudentBoughtForTeacher(userId);
        return ResponseEntity.ok(courses);
    }

    
    @GetMapping("/admin/courses/student/{userId}")
    public ResponseEntity<List<Courses>> getCouresStudentBoughtForAdmin(@PathVariable Integer userId){
    try {
        List<Courses> courses = courseService.getListCourseForStudentBought(userId);
        return  ResponseEntity.ok().body(courses);
    } catch (Exception e) {
        return  ResponseEntity.badRequest().build();
    }
    }
    
        @GetMapping("general/homepage")
    public ResponseEntity<Map<String, Object>> getHomePageData() {
        Map<String, Object> data = new HashMap<>();
        data.put("topRatedCourses", courseService.getTopRatedCourses());
        data.put("promotionalCourses", courseService.getCoursesWithPromotionActive());
        data.put("topTeacherCourses", courseService.getCoursesByTopTeacher());
        data.put("freeCourses", courseService.getFreeCourses());
        data.put("newestCourses", courseService.getNewestCourses());
        return ResponseEntity.ok(data);
    }
}
    


