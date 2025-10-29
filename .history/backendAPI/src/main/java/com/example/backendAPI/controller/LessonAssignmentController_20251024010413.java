package com.example.backendAPI.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.example.backendAPI.domain.LessonAssignments;
import com.example.backendAPI.domain.Lessons;
import com.example.backendAPI.domain.Teachers;
import com.example.backendAPI.service.LessonAssignmentService;

@RestController

public class LessonAssignmentController {

    private final LessonAssignmentService service;

    public LessonAssignmentController(LessonAssignmentService service) {
        this.service = service;
    }

 
    @PostMapping("/teacher/lesson-assignments/upload")
    public ResponseEntity<?> uploadAssignment(
            @RequestParam int lessonId,
            @RequestParam int teacherId,
            @RequestParam("file") MultipartFile file) {

        LessonAssignments lessonAssignment = new LessonAssignments();
        Lessons lesson = new Lessons(); lesson.setId(lessonId);
        Teachers teacher = new Teachers(); teacher.setId(teacherId);
        lessonAssignment.setLesson(lesson);
        lessonAssignment.setTeacher(teacher);

         service.createAssignment(lessonAssignment, file);
        return ResponseEntity.ok().body("tạo thành công");
    }

    @GetMapping("/teacher/lesson-assignments/lesson/{lessonId}")
    public ResponseEntity<List<LessonAssignments>> getAssignmentsByLesson(@PathVariable int lessonId) {
        return ResponseEntity.ok(service.getAssignmentsByLesson(lessonId));
    }

    @PutMapping("/teacher/lesson-assignments/{id}")
    public ResponseEntity<?> updateAssignment(@PathVariable int id, @RequestParam("file") MultipartFile file) {
        LessonAssignments updated = service.updateAssignment(id, file);
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/teacher/lesson-assignments/{id}")
    public ResponseEntity<?> deleteAssignment(@PathVariable int id) {
        service.deleteAssignment(id);
        return ResponseEntity.ok("Xóa bài tập thành công");
    }
}
