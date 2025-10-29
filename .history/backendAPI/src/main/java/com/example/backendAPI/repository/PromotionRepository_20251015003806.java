package com.example.backendAPI.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.example.backendAPI.domain.Promotions;
@Repository
public interface PromotionRepository extends JpaRepository<Promotions,Integer > {
    
}
