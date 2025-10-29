package com.example.backendAPI.service;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Date;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.example.backendAPI.domain.LessonAssignments;
import com.example.backendAPI.domain.Users;
import com.example.backendAPI.repository.LessonAssignmentRepository;
import com.example.backendAPI.repository.LessonRepository;
import com.example.backendAPI.repository.TeacherRepository;
import com.example.backendAPI.repository.UserRepository;

@Service
public class LessonAssignmentService {
    private final LessonAssignmentRepository lessonAssignmentRepository;
    private final LessonRepository lessonRepository;
    private final TeacherRepository teacherRepository;
    private final UserRepository userRepository;

    public LessonAssignmentService(LessonAssignmentRepository lessonAssignmentRepository, LessonRepository lessonRepository, TeacherRepository teacherRepository,UserRepository userRepository) {
        this.lessonAssignmentRepository = lessonAssignmentRepository;
        this.lessonRepository = lessonRepository;
        this.teacherRepository = teacherRepository;
        this.userRepository=userRepository;
    }
     @Value("${file.upload-lesson-assignment}")
    private String uploadLessonAssignmentDir;
public Users getUserLogined() {
    Object principal = SecurityContextHolder.getContext().getAuthentication().getPrincipal();
    String username;

    if (principal instanceof UserDetails) {
        username = ((UserDetails) principal).getUsername();
    } else {
        username = principal.toString();
    }

    System.out.println("Principal: " + principal);
    System.out.println("Username/email from principal: " + username);

    Optional<Users> user = userRepository.findByEmail(username);
    if (user.isEmpty()) {
        throw new RuntimeException("User not found with email: " + username);
    }
    return user.get();
}
   public void createAssignment(LessonAssignments assignment, MultipartFile fileAssignment) {
        try {
            
            var lesson = lessonRepository.findById(assignment.getLesson().getId())
                    .orElseThrow(() -> new RuntimeException("Lesson not found"));
            var teacher = getUserLogined().getTeacher();

            String originalFilename = fileAssignment.getOriginalFilename();
            String uniqueFileName = UUID.randomUUID() + "_" + originalFilename;

            Path uploadPath = Paths.get(uploadLessonAssignmentDir);
            if (!Files.exists(uploadPath)) {
                Files.createDirectories(uploadPath);
            }

            Path filePath = uploadPath.resolve(uniqueFileName);
            Files.copy(fileAssignment.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);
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
     public List<LessonAssignments> getAssignmentsByLesson(int lessonId) {
        return lessonAssignmentRepository.findByLesson_Id(lessonId);
    }

    // ========== UPDATE ==========
    public LessonAssignments updateAssignment(int id, MultipartFile newFile) {
        try {
            LessonAssignments assignment = lessonAssignmentRepository.findById(id)
                    .orElseThrow(() -> new RuntimeException("Assignment not found"));

            if (assignment.getFileUrl() != null) {
                String oldPath = uploadLessonAssignmentDir + "/" + assignment.getFileUrl().replace("/lesson-assignments/", "");
                Files.deleteIfExists(Paths.get(oldPath));
            }

            String newFileName = UUID.randomUUID() + "_" + newFile.getOriginalFilename();
            Path path = Paths.get(uploadLessonAssignmentDir);
            if (!Files.exists(path)) Files.createDirectories(path);

            Path newFilePath = path.resolve(newFileName);
            Files.copy(newFile.getInputStream(), newFilePath, StandardCopyOption.REPLACE_EXISTING);

            assignment.setFileName(newFile.getOriginalFilename());
            assignment.setFileUrl("/lesson-assignments/" + newFileName);
            assignment.setUploadDate(new Date());

            return lessonAssignmentRepository.save(assignment);
        } catch (IOException e) {
            throw new RuntimeException("Error updating assignment file", e);
        }
    }

    // ========== DELETE ==========
    public void deleteAssignment(int id) {
        LessonAssignments assignment = lessonAssignmentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Assignment not found"));
        try {
            String fileName = assignment.getFileUrl().replace("/lesson-assignments/", "");
            Files.deleteIfExists(Paths.get(uploadLessonAssignmentDir, fileName));
        } catch (IOException e) {
            e.printStackTrace();
        }
        lessonAssignmentRepository.delete(assignment);
    }
}
