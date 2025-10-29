package com.example.backendAPI.security;

import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Service;

import com.example.backendAPI.domain.Courses;
import com.example.backendAPI.domain.Promotions;
import com.example.backendAPI.repository.CourseRepository;
import com.example.backendAPI.repository.PromotionRepository;

@Service
public class PromotionService {
    private final PromotionRepository promotionRepository;
    private final CourseRepository courseRepository;
    public PromotionService(PromotionRepository promotionRepository,CourseRepository courseRepository){
        this.promotionRepository=promotionRepository;
        this.courseRepository=courseRepository;
    }
    public List<Promotions> getAllPromotion(){
        return promotionRepository.findAll();
    }
    public void createPromotion(Promotions promotion,Integer courseId){
        Optional<Courses> courseOpt = courseRepository.findById(courseId);
        if (courseOpt.isPresent()) {
            Courses course = courseOpt.get();
            promotion.setCourse(course);
            promotionRepository.save(promotion);
        } else {
            throw new RunTimeException("Không tìm thấy khóa học có ID = " + courseId);
        }


    }
    public void updatePromotion(Promotions newPromotion ,Integer promotionId){
        Optional<Promotions> promotion = promotionRepository.findById(promotionId);
        if(promotion.isPresent()){

        }
    }
}
