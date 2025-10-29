package com.example.backendAPI.service;

import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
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
    @Transactional
    public void updateLesson(Lessons lesson, MultipartFile videoFile, Integer id) {
        try {
            Lessons oldLesson = lessonRepository.findById(id)
                    .orElseThrow(() -> new RuntimeException("Không tìm thấy bài học với ID = " + id));

            // Cập nhật tiêu đề
            oldLesson.setTitle(lesson.getTitle());

            // Nếu có upload video mới
            if (videoFile != null && !videoFile.isEmpty()) {
                Path uploadPath = Paths.get(uploadVideoDir);
                Files.createDirectories(uploadPath);

                String fileName = System.currentTimeMillis() + "_" + videoFile.getOriginalFilename();
                Path filePath = uploadPath.resolve(fileName);

                // Lưu video mới
                videoFile.transferTo(filePath.toFile());

                // Xóa video cũ nếu có
                if (oldLesson.getVideoUrl() != null) {
                    String oldFileName = Paths.get(oldLesson.getVideoUrl()).getFileName().toString();
                    Path oldVideoPath = uploadPath.resolve(oldFileName);
                    Files.deleteIfExists(oldVideoPath);
                }

                // Set URL public
                oldLesson.setVideoUrl("/videos/" + fileName);
            }

            // Lưu lại lesson
            lessonRepository.save(oldLesson);

        } catch (Exception e) {
            throw new RuntimeException("Lỗi khi cập nhật bài học: " + e.getMessage(), e);
        }
    }

    public List<Lessons> getLessonsByCourseId(Integer courseId) {
        Courses course = courseRepository.findById(courseId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy khóa học có ID = " + courseId));
        return lessonRepository.findByCourse(course); 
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
