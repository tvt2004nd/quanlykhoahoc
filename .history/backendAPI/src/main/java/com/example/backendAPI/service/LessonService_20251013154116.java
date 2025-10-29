package com.example.backendAPI.service;

import java.nio.file.Files;
import java.nio.file.Paths;
import java.util.List;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.example.backendAPI.domain.Lessons;
import com.example.backendAPI.repository.LessonRepository;

import jakarta.persistence.criteria.Path;

@Service
public class LessonService {
    @Value("${file.upload-video}")
    private String uploadDir;
    private final LessonRepository lessonRepository;
    public LessonService(LessonRepository lessonRepository){
        this.lessonRepository=lessonRepository;

    }
    public List<Lessons> getAllLessonByCourseId(Integer id){
        List<Lessons> lessons=lessonRepository.findByCourse_Id(id);
        return  lessons;
    }
    public void createLesson(Lessons lesson , MultipartFile videoFile,Integer courseId){
         if (videoFile != null && !videoFile.isEmpty()) {
            try {
                Path uploadPath = Paths.get(uploadDir);
                Files.createDirectories(uploadPath);

                String filename = System.currentTimeMillis() + "_" + imageCourse.getOriginalFilename();
                Path filePath = uploadPath.resolve(filename);

                imageCourse.transferTo(filePath.toFile());
                courses.setImage(filename);

            } catch (Exception e) {
                throw new RuntimeException("Lỗi upload ảnh trong createCourse: " + e.getMessage(), e);
            }

    }
}
