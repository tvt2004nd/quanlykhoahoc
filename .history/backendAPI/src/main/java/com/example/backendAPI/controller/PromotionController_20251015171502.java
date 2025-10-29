package com.example.backendAPI.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;

import com.example.backendAPI.domain.Promotions;
import com.example.backendAPI.security.PromotionService;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;



@RestController
public class PromotionController {
    private final PromotionService promotionService;
    public PromotionController(PromotionService promotionService){
        this.promotionService=promotionService;
    }
    @GetMapping("/teacher/promotion/course/{courseId}")
    public ResponseEntity <List<Promotions>> getAllPromotionOfCourse(@PathVariable Integer courseId) {
       List <Promotions> listPromotion = promotionService.getPromotionForCourse(courseId);
        return ResponseEntity.ok().body(listPromotion);
    }
    @PostMapping("/teacher/add/promotion/course/{courseId}")
    public ResponsesEntity <?> createPromotionForCourse(@RequestBody Promotions promotion ,@PathVariable Integer courseId) {
        promotionService.createPromotion(promotion, courseId);
        
        return  ResponseEntity.ok().body("thêm thành công khuyến mãi");
    }
    
    
}
