package com.example.backendAPI.service;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.example.backendAPI.domain.LessonAssignments;
import com.example.backendAPI.repository.LessonAssignmentRepository;

@Service
public class LessonAssignment {
    private final LessonAssignmentRepository lessonAssignmentRepository;
    public LessonAssignment(LessonAssignmentRepository lessonAssignmentRepository){
        this.lessonAssignmentRepository=lessonAssignmentRepository;
    }
    public void createAssignment(LessonAssignments assignments , MultipartFile fileAssignment)
}
