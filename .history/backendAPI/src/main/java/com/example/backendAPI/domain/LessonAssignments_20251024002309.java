package com.example.backendAPI.domain;

import java.util.Date;

import org.springframework.format.annotation.DateTimeFormat;

import com.fasterxml.jackson.annotation.JsonBackReference;
import com.fasterxml.jackson.annotation.JsonFormat;
import com.fasterxml.jackson.annotation.JsonManagedReference;
import com.fasterxml.jackson.annotation.JsonProperty;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "lesson_assignments")

public class LessonAssignments {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int id;

    private String fileName; // tên file gốc (VD: "baitap1.pdf")

    private String fileUrl; // đường dẫn lưu file (VD: "/uploads/lessons/baitap1.pdf")

    @DateTimeFormat(pattern = "yyyy-MM-dd HH:mm:ss")  // để nhận từ form hoặc param
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss", timezone = "Asia/Ho_Chi_Minh")
    private Date uploadDate; // ngày tải lên

    // Liên kết tới bài học
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "lesson_id", nullable = false)
    @JsonBackReference(value = "lesson-assignment")
    private Lessons lesson;

    // Liên kết tới giáo viên
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "teacher_id", nullable = false)
    @JsonBackReference(value = "teacher-assignment")
    private Teachers teacher;
}
