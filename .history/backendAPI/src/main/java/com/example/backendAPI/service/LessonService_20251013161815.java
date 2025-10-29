package com.example.backendAPI.service;

import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.example.backendAPI.domain.Courses;
import com.example.backendAPI.domain.Lessons;
import com.example.backendAPI.repository.CourseRepository;
import com.example.backendAPI.repository.LessonRepository;



@Service
public class LessonService {
    @Value("${file.upload-video}")
    private String uploadDir;
    private final LessonRepository lessonRepository;
    private  final CourseRepository courseRepository;
    public LessonService(LessonRepository lessonRepository,CourseRepository courseRepository){
        this.lessonRepository=lessonRepository;
        this.courseRepository=courseRepository;

    }
    public  void deleteLesson(Integer id){
        Lessons lesson = lessonRepository.findById(id).orElseThrow(()-> new RuntimeException("không tìm thấy bài học có id ="+id));
        lessonRepository.delete(lesson);
    }
    public void updateLesson(Lessons lesson,MultipartFile videoFile,Integer id){
        Lessons oldLesson = lessonRepository.findById(id).orElseThrow(()->new RuntimeException("không tìm thấy bài học"));
        oldLesson.setTitle(lesson.getTitle());
                if (videoFile != null && !videoFile.isEmpty()) {
            try {
                Path uploadPath = Paths.get(uploadDir);
                Files.createDirectories(uploadPath);

                String filename = System.currentTimeMillis() + "_" + videoFile.getOriginalFilename();
                Path filePath = uploadPath.resolve(filename);
                videoFile.transferTo(filePath.toFile());

                // Xóa ảnh cũ (nếu có)
                if (existingCourse.ge() != null) {
                    Path oldImagePath = uploadPath.resolve(existingCourse.getImage());
                    Files.deleteIfExists(oldImagePath);
                }

                existingCourse.setImage(filename);
            } catch (Exception e) {
                throw new RuntimeException("Lỗi upload ảnh: " + e.getMessage(), e);
            }
    }
    public void createLesson(Lessons lesson, MultipartFile videoFile, Integer courseId) {
        try {
            Optional<Courses> courseOpt = courseRepository.findById(courseId);
            if (courseOpt.isEmpty()) {
                throw new RuntimeException("Không tìm thấy khóa học có ID = " + courseId);
            }

            if (videoFile != null && !videoFile.isEmpty()) {
                Path uploadPath = Paths.get(uploadDir);
                Files.createDirectories(uploadPath);

                String fileName = System.currentTimeMillis() + "_" + videoFile.getOriginalFilename();
                Path filePath = uploadPath.resolve(fileName);

                videoFile.transferTo(filePath.toFile());
                lesson.setVideoUrl("/videos/" + fileName);
            }

            lesson.setCourse(courseOpt.get());

            lessonRepository.save(lesson);

        } catch (Exception e) {
            throw new RuntimeException(" Lỗi khi tạo bài học: " + e.getMessage(), e);
        }
    }

}
