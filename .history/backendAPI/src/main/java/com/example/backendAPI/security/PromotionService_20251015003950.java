package com.example.backendAPI.security;

import org.springframework.stereotype.Service;

import com.example.backendAPI.repository.PromotionRepository;

@Service
public class PromotionService {
    private final PromotionRepository promotionRepository;
    public PromotionService(PromotionRepository promotionRepository){
        this.promotionRepository=promotionRepository;
    }
    
}
