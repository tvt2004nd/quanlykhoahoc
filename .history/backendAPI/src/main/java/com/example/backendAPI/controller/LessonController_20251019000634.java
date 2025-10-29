package com.example.backendAPI.controller;

import java.util.List;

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
import com.example.backendAPI.domain.Lessons;
import com.example.backendAPI.service.CourseService;
import com.example.backendAPI.service.LessonService;


@RestController
public class LessonController {
    private final LessonService lessonService;
    private final CourseService courseService;
    public LessonController(LessonService lessonService,CourseService courseService){
        this.lessonService=lessonService;
        this.courseService=courseService;
    }
    @PostMapping(value = "/add/lesson", consumes = "multipart/form-data")
        public ResponseEntity<?> createLesson(
                @RequestParam("title") String title,
                @RequestParam("courseId") Integer courseId,
                @RequestPart(value = "videoFile", required = false) MultipartFile videoFile) {
            try {
                // Tạo đối tượng bài học
                Lessons lesson = new Lessons();
                lesson.setTitle(title);
                // Gọi service để lưu
                lessonService.createLesson(lesson, videoFile, courseId);

                return ResponseEntity.ok("Thêm bài học thành công!");
            } catch (Exception e) {
                return ResponseEntity.badRequest().body("Lỗi khi thêm bài học: " + e.getMessage());
            }
        }
    
    @PutMapping(value = "teacher/update/lesson/{id}", consumes = "multipart/form-data")
    public ResponseEntity<?> updateLesson(
            @PathVariable Integer id,
            @RequestParam("title") String title, // Thay thế @RequestPart("lesson")
            @RequestPart(value = "videoFile", required = false) MultipartFile videoFile) {
        try {
            Lessons lesson = new Lessons();
            lesson.setTitle(title); // Gán title vào đối tượng lesson
            lessonService.updateLesson(lesson, videoFile, id);
            return ResponseEntity.ok("Cập nhật bài học thành công!");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Lỗi khi cập nhật bài học: " + e.getMessage());
        }
    }
        @DeleteMapping(value="teacher/delete/lesson/{id}")
        public ResponseEntity<?> deleteLesson(@PathVariable Integer id){
            try {
                lessonService.deleteLesson(id);
                return ResponseEntity.ok().body("xóa thành công");
            } catch (Exception e) {
                return  ResponseEntity.badRequest().body("lỗi khi xóa lesson");
            }

        }
            // New endpoint to get lessons by Course ID
    @GetMapping("/teacher/course/{courseId}/lessons")
    public ResponseEntity<?> getLessonsByCourseId(@PathVariable Integer courseId) {
        try {
            List<Lessons> lessons = lessonService.getLessonsByCourseId(courseId);
            return ResponseEntity.ok(lessons);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Lỗi khi lấy danh sách bài học: " + e.getMessage());
        }
    }

    @GetMapping("/admin/course/{courseId}/lessons")
    public ResponseEntity<?> getLessonsForAdminByCourseId(@PathVariable Integer courseId) {
        try {
            List<Lessons> lessons = lessonService.getLessonsByCourseId(courseId);
            return ResponseEntity.ok(lessons);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Lỗi khi lấy danh sách bài học: " + e.getMessage());
        }
    }
    @GetMapping("/admin/course/{courseId}")
    public ResponseEntity<?> getCourseByIdForAdmin(@PathVariable Integer courseId) {
        try {
            // Sử dụng CourseService để lấy thông tin khóa học
            Courses course = courseService.getCourseById(courseId); // Giả định có phương thức này

            if (course == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Không tìm thấy khóa học với ID: " + courseId);
            }

            return ResponseEntity.ok(course);
        } catch (Exception e) {
            // Ghi log lỗi để dễ dàng debug hơn
            System.err.println("Lỗi khi Admin lấy thông tin khóa học " + courseId + ": " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                                 .body("Lỗi máy chủ khi lấy thông tin khóa học: " + e.getMessage());
        }
    }
    @GetMapping("/student/course/{courseId}/lessons")
    public ResponseEntity<List<Lessons>> getLessonsForStudentByCourseId(@PathVariable Integer courseId) {
        try {
            List<Lessons> lessons = lessonService.getLessonsByCourseId(courseId);
            return ResponseEntity.ok(lessons);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

}
