package com.example.backendAPI.service;

import java.nio.file.Files;
import java.nio.file.Paths;
import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.example.backendAPI.domain.Courses;
import com.example.backendAPI.domain.Lessons;
import com.example.backendAPI.repository.CourseRepository;
import com.example.backendAPI.repository.LessonRepository;

import jakarta.persistence.criteria.Path;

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
    public List<Lessons> getAllLessonByCourseId(Integer id){
        List<Lessons> lessons=lessonRepository.findByCourse_Id(id);
        return  lessons;
    }
public void createLesson(Lessons lesson, MultipartFile videoFile, Integer courseId) {
    try {
        // 1️⃣ Tìm khóa học tương ứng
        Optional<Courses> courseOpt = courseRepository.findById(courseId);
        if (courseOpt.isEmpty()) {
            throw new RuntimeException("Không tìm thấy khóa học có ID = " + courseId);
        }

        // 2️⃣ Nếu có file video gửi lên
        if (videoFile != null && !videoFile.isEmpty()) {
            String uploadDir = "uploads/videos/"; // Thư mục lưu video
            Path uploadPath = Paths.get(uploadDir);
            Files.createDirectories(uploadPath);

            // 3️⃣ Đặt tên file duy nhất (để không bị trùng)
            String fileName = System.currentTimeMillis() + "_" + videoFile.getOriginalFilename();
            Path filePath = uploadPath.resolve(fileName);

            // 4️⃣ Lưu file video vào thư mục
            videoFile.transferTo(filePath.toFile());

            // 5️⃣ Lưu đường dẫn video vào entity Lesson
            lesson.setVideoUrl("/videos/" + fileName);
        }

        // 6️⃣ Gắn khóa học cho bài học
        lesson.setCourse(courseOpt.get());

        // 7️⃣ Lưu vào database
        lessonRepository.save(lesson);

    } catch (Exception e) {
        throw new RuntimeException("❌ Lỗi khi tạo bài học: " + e.getMessage(), e);
    }
}

}
