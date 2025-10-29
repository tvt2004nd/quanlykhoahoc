package com.example.backendAPI.service;

import java.util.Collections;
import java.util.List;
import java.util.Optional;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.backendAPI.domain.Courses;
import com.example.backendAPI.domain.Promotions;
import com.example.backendAPI.domain.Teachers;
import com.example.backendAPI.repository.CourseRepository;
import com.example.backendAPI.repository.PromotionRepository;
import com.example.backendAPI.repository.TeacherRepository;

@Service
public class PromotionService {
    private final PromotionRepository promotionRepository;
    private final CourseRepository courseRepository;
    private final TeacherRepository teacherRepository;
    public PromotionService(PromotionRepository promotionRepository,CourseRepository courseRepository,TeacherRepository teacherRepository){
        this.promotionRepository=promotionRepository;
        this.courseRepository=courseRepository;
        this.teacherRepository=teacherRepository;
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
    @Transactional
  public List<Promotions> getPromotionsByLoggedInTeacher() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            // Should be handled by security configuration (e.g., @PreAuthorize)
            return Collections.emptyList();
        }

        String username;
        Object principal = authentication.getPrincipal();

        if (principal instanceof UserDetails) {
            username = ((UserDetails) principal).getUsername();
        } else {
            username = principal.toString();
        }

        Optional<Teachers> teacherOptional = teacherRepository.findByUserEmail(username);

        if (teacherOptional.isPresent()) {
            Teachers teacher = teacherOptional.get();
            // Use the repository method to find promotions by the teacher's ID
            return promotionRepository.findByCourse_Teacher_Id(teacher.getId());
        } else {
            throw new RuntimeException("No teacher found for current user: " + username);
        }
    }
        //láy khóa học theo khuyến mãi
        public String getCourseNameByPromotion(Integer id) {
            Promotions promotion = promotionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy khuyến mãi"));

            Courses course = promotion.getCourse();  // 🔹 lấy course gắn với promotion
            if (course == null) {
                return null; // hoặc throw lỗi
            }

            return course.getName(); // 🔹 trả tên khóa học
        }


    
}
