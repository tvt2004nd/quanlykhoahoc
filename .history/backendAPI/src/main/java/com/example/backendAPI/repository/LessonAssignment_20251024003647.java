package com.example.backendAPI.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.backendAPI.domain.LessonAssignments;

public interface LessonAssignment extends  JpaRepository<LessonAssignments, >{
    
}
