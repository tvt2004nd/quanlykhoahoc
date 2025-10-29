package com.example.backendAPI.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.backendAPI.domain.Comments;

public interface CommentRepository extends JpaRepository<Comments, Integer> {
    
}
