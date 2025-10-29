package com.example.backendAPI.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.example.backendAPI.domain.Comments;
import com.example.backendAPI.domain.Courses;

import java.util.List;


@Repository
public interface CommentRepository extends JpaRepository<Comments, Integer> {
    List<Comments> findByCourse(Courses course);
}
