package com.example.backendAPI.security;

import java.util.List;

import org.springframework.stereotype.Service;

import com.example.backendAPI.domain.Promotions;
import com.example.backendAPI.repository.PromotionRepository;

@Service
public class PromotionService {
    private final PromotionRepository promotionRepository;
    public PromotionService(PromotionRepository promotionRepository){
        this.promotionRepository=promotionRepository;
    }
    public List<Promotions> getAllPromotion(){
        return promotionRepository.findAll();
    }
    public void createPromotion(Promotions promotions){

    }
}
