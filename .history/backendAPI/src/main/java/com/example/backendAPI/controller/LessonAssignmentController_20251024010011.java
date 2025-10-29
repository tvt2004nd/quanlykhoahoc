package com.example.backendAPI.controller;

import com.example.backendAPI.domain.*;
import com.example.backendAPI.service.LessonAssignmentService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.util.List;

@RestController
@RequestMapping("/teacher/lesson-assignments")
public class LessonAssignmentController {

    private final LessonAssignmentService service;

    public LessonAssignmentController(LessonAssignmentService service) {
        this.service = service;
    }

    // 🟢 CREATE
    @PostMapping("/upload")
    public ResponseEntity<?> uploadAssignment(
            @RequestParam int lessonId,
            @RequestParam int teacherId,
            @RequestParam("file") MultipartFile file) {

        LessonAssignments a = new LessonAssignments();
        Lessons l = new Lessons(); l.setId(lessonId);
        Teachers t = new Teachers(); t.setId(teacherId);
        a.setLesson(l);
        a.setTeacher(t);

        LessonAssignments saved = service.createAssignment(a, file);
        return ResponseEntity.ok(saved);
    }

    // 🟡 READ
    @GetMapping("/lesson/{lessonId}")
    public ResponseEntity<List<LessonAssignments>> getAssignmentsByLesson(@PathVariable int lessonId) {
        return ResponseEntity.ok(service.getAssignmentsByLesson(lessonId));
    }

    // 🟠 UPDATE
    @PutMapping("/{id}")
    public ResponseEntity<?> updateAssignment(@PathVariable int id, @RequestParam("file") MultipartFile file) {
        LessonAssignments updated = service.updateAssignment(id, file);
        return ResponseEntity.ok(updated);
    }

    // 🔴 DELETE
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteAssignment(@PathVariable int id) {
        service.deleteAssignment(id);
        return ResponseEntity.ok("Xóa bài tập thành công");
    }
}
