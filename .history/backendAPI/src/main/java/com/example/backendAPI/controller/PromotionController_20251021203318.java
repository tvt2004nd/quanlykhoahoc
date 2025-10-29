package com.example.backendAPI.controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import com.example.backendAPI.domain.Courses;
import com.example.backendAPI.domain.Promotions;
import com.example.backendAPI.service.PromotionService;





@RestController
public class PromotionController {
    private final PromotionService promotionService;
    public PromotionController(PromotionService promotionService){
        this.promotionService=promotionService;
    }

    @PostMapping("/teacher/add/promotion/course/{courseId}")
    public ResponseEntity<?> createPromotionForCourse(@RequestBody Map<String, Object> payload,
                                                    @PathVariable Integer courseId) {
        promotionService.createPromotion(payload, courseId);
        return ResponseEntity.ok("Thêm thành công khuyến mãi");
    }


    @PutMapping("/teacher/update/promotion/{prId}")
    public ResponseEntity<?> updatePromotion(@RequestBody Map<String, Object> payload,
                                            @PathVariable Integer prId) {
        promotionService.updatePromotion(payload, prId);
        return ResponseEntity.ok("Chỉnh sửa thành công");
    }

    @DeleteMapping("/teacher/delete/promotion/{prId}")
    public ResponseEntity<?> deletePromotion(@PathVariable Integer prId) {
        promotionService.deletePromotion(prId);
        
        return ResponseEntity.ok().body("Xóa thành công");
    }
    @GetMapping("/teacher/promotions") 
    public ResponseEntity<List<Promotions>> getMyPromotions() {
        List<Promotions> promotions = promotionService.getPromotionsByLoggedInTeacher();
        return ResponseEntity.ok().body(promotions);
    }
@GetMapping("/teacher/promotion/{id}/course")
public ResponseEntity<Courses> getCourseByPromotion(@PathVariable Integer id) {
    Courses course = promotionService.getCourseByPromotion(id);
    return ResponseEntity.ok(course);
}



    
    
    
}
