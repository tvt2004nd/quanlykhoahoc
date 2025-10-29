package com.example.backendAPI.service;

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
            throw new RuntimeException("Không tìm thấy khóa học có ID = " + courseId);
        }
    }
    public void updatePromotion(Promotions newPromotion ,Integer promotionId){
        Optional<Promotions> promotionOpt = promotionRepository.findById(promotionId);
        if(promotionOpt.isPresent()){
            Promotions promotion = promotionOpt.get();
            promotion.setName(newPromotion.getName()); // Update name field
            promotion.setDiscount_value(newPromotion.getDiscount_value());
            promotion.setEnd_date(newPromotion.getEnd_date());
            promotion.setStart_date(newPromotion.getStart_date());
            promotionRepository.save(promotion);
        }
        else{
            throw  new RuntimeException("Không tìm thấy mã khuyến mãi có id là "+promotionId);
        }
    }
    public List<Promotions> getPromotionForCourse(Integer courseId){
        Optional<Courses> couOptional = courseRepository.findById(courseId);
        if(couOptional.isPresent()){
            Courses course= couOptional.get();
            return  promotionRepository.findByCourse(course);
        }
        else{
            throw  new RuntimeException("Không tìm thấy course"+courseId);
        }
    }
    public void deletePromotion(Integer promotionId){
        Promotions promotion = promotionRepository.findById(promotionId).orElseThrow(()->  new RuntimeException("Không tìm thấy promotion"+ promotionId));
        promotionRepository.delete(promotion);
    }
    public List<Promotions> getAllCourseForTeacher(Integer teacherId){
        // Ensure this method works correctly. It should fetch promotions
        // where the associated course belongs to the given teacherId.
        List<Promotions> listPromotions = promotionRepository.findByCourse_Teacher_Id(teacherId);
        return  listPromotions;
    }
}