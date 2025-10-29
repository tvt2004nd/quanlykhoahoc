package com.example.backendAPI.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.backendAPI.domain.Lessons;

public interface LessonRepository extends JpaRepository<Lessons, Integer> {
    
}
