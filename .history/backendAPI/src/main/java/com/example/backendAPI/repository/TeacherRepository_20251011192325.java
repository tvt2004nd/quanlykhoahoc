package com.example.backendAPI.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.backendAPI.domain.Teachers;

public interface TeacherRepository extends JpaRepository<Teachers, Integer>{
    
}
