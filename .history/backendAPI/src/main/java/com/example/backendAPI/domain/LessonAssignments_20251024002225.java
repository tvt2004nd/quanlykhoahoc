package com.example.backendAPI.domain;

import jakarta.persistence.Entity;
import jakarta.persistence.Table;

@Entity
@Table(name = "lesson_assignments")

public class LessonAssignments {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int id;

    private String fileName; // tên file gốc (VD: "baitap1.pdf")

    private String fileUrl; // đường dẫn lưu file (VD: "/uploads/lessons/baitap1.pdf")

    @Temporal(TemporalType.TIMESTAMP)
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
