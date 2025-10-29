package com.example.backendAPI.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.example.backendAPI.domain.LessonAssignments;

@Repository
public interface LessonAssignmentRepository extends  JpaRepository<LessonAssignments,Integer >{
     List<LessonAssignments> findByLesson_Id(int lessonId);
}
