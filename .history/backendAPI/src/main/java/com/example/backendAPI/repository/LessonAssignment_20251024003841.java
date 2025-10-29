package com.example.backendAPI.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.example.backendAPI.domain.LessonAssignments;

@Repository
public interface LessonAssignment extends  JpaRepository<LessonAssignments,Integer >{
    
}
