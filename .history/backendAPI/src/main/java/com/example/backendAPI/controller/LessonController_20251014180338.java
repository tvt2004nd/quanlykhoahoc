package com.example.backendAPI.controller;

import java.util.List;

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

import com.example.backendAPI.domain.Lessons;
import com.example.backendAPI.service.LessonService;


@RestController
public class LessonController {
    private final LessonService lessonService;
    public LessonController(LessonService lessonService){
        this.lessonService=lessonService;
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

@GetMapping("/admin/courses/{courseId}/lessons")
//                     ^ Thêm chữ 's' vào đây để khớp với đường dẫn React
public ResponseEntity<?> getLessonsForAdminByCourseId(@PathVariable Integer courseId) {
    try {
        List<Lessons> lessons = lessonService.getLessonsByCourseId(courseId);
        return ResponseEntity.ok(lessons);
    } catch (Exception e) {
        return ResponseEntity.badRequest().body("Lỗi khi lấy danh sách bài học: " + e.getMessage());
    }
}
    

}
