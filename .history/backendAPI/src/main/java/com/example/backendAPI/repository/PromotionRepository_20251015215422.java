package com.example.backendAPI.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.example.backendAPI.domain.Courses;
import com.example.backendAPI.domain.Promotions;

@Repository
public interface PromotionRepository extends JpaRepository<Promotions,Integer > {
    List<Promotions> findByCourse(Courses course);
    List<Promotions>findByCourse_Teacher_TId(Integer teacherId);
}
