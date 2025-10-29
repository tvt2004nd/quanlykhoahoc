package com.example.backendAPI.service;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Date;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.example.backendAPI.domain.LessonAssignments;
import com.example.backendAPI.repository.LessonAssignmentRepository;
import com.example.backendAPI.repository.LessonRepository;
import com.example.backendAPI.repository.TeacherRepository;

@Service
public class LessonAssignment {
    private final LessonAssignmentRepository lessonAssignmentRepository;
    private final LessonRepository lessonRepository;
    private final TeacherRepository teacherRepository;

    public LessonAssignment(LessonAssignmentRepository lessonAssignmentRepository, LessonRepository lessonRepository, TeacherRepository teacherRepository) {
        this.lessonAssignmentRepository = lessonAssignmentRepository;
        this.lessonRepository = lessonRepository;
        this.teacherRepository = teacherRepository;
    }
     @Value("${file.upload-lesson-assignment}")
    private String uploadLessonAssignmentDir;

   public void createAssignment(LessonAssignments assignment, MultipartFile fileAssignment) {
        try {
            
            var lesson = lessonRepository.findById(assignment.getLesson().getId())
                    .orElseThrow(() -> new RuntimeException("Lesson not found"));
            var teacher = teacherRepository.findById(assignment.getTeacher().getId())
                    .orElseThrow(() -> new RuntimeException("Teacher not found"));

            // ========== 2️⃣ Tạo tên file duy nhất ==========
            String originalFilename = fileAssignment.getOriginalFilename();
            String uniqueFileName = UUID.randomUUID() + "_" + originalFilename;

            // ========== 3️⃣ Tạo thư mục nếu chưa tồn tại ==========
            Path uploadPath = Paths.get(uploadLessonAssignmentDir);
            if (!Files.exists(uploadPath)) {
                Files.createDirectories(uploadPath);
            }

            // ========== 4️⃣ Lưu file vào thư mục ==========
            Path filePath = uploadPath.resolve(uniqueFileName);
            Files.copy(fileAssignment.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);

            // ========== 5️⃣ Lưu thông tin vào DB ==========
            assignment.setFileName(originalFilename);
            assignment.setFileUrl("/lesson-assignments/" + uniqueFileName);
            assignment.setUploadDate(new Date());
            assignment.setLesson(lesson);
            assignment.setTeacher(teacher);

            lessonAssignmentRepository.save(assignment);

        } catch (IOException e) {
            throw new RuntimeException("Failed to upload assignment file", e);
        }
    }
}
