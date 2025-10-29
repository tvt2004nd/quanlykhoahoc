package com.example.backendAPI.service;

import org.springframework.stereotype.Service;

import com.example.backendAPI.repository.LessonAssignmentRepository;

@Service
public class LessonAssignment {
    private final LessonAssignmentRepository lessonAssignmentRepository;
    public LessonAssignment(LessonAssignmentRepository lessonAssignmentRepository){
        this.lessonAssignmentRepository=lessonAssignmentRepository;
    }
    
}
