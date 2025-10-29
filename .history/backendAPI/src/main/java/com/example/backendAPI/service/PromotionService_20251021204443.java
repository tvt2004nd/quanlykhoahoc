package com.example.backendAPI.service;
import java.text.ParseException;
import java.text.SimpleDateFormat;
import java.util.Collections;
import java.util.Date;
import java.util.List;
import java.util.Map;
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
    // public void createPromotion(Promotions promotion,Integer courseId){
    //     Optional<Courses> courseOpt = courseRepository.findById(courseId);
    //     if (courseOpt.isPresent()) {
    //         Courses course = courseOpt.get();
    //         promotion.setCourse(course);
    //         promotionRepository.save(promotion);
    //     } else {
    //         throw new RuntimeException("Không tìm thấy khóa học có ID = " + courseId);
    //     }
    // }
        public void createPromotion(Map<String, Object> payload, Integer courseId) {
            Courses course = courseRepository.findById(courseId)
                    .orElseThrow(() -> new RuntimeException("Không tìm thấy khóa học"));

            Promotions promotion = new Promotions();
            promotion.setName((String) payload.get("name"));
            promotion.setDiscount_value((Integer) payload.get("discount_value"));

            SimpleDateFormat sdf = new SimpleDateFormat("yyyy-MM-dd");
            try {
                String startDateStr = (String) payload.get("start_date");
                String endDateStr = (String) payload.get("end_date");
                Date startDate = sdf.parse(startDateStr);
                Date endDate = sdf.parse(endDateStr);

                promotion.setStart_date(startDate);
                promotion.setEnd_date(endDate);
            } catch (ParseException e) {
                throw new RuntimeException("Ngày bắt đầu hoặc kết thúc không hợp lệ: " + e.getMessage());
            }

            promotion.setCourse(course);
            promotionRepository.save(promotion);
        }
         public void updatePromotion(Map<String, Object> payload, Integer promotionId) {
        Promotions promotion = promotionRepository.findById(promotionId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy mã khuyến mãi có id = " + promotionId));

        // Cập nhật các trường cơ bản
        if (payload.get("name") != null) {
            promotion.setName((String) payload.get("name"));
        }
        if (payload.get("discount_value") != null) {
            promotion.setDiscount_value((Integer) payload.get("discount_value"));
        }

        // Parse ngày
        SimpleDateFormat sdf = new SimpleDateFormat("yyyy-MM-dd");
        try {
            if (payload.get("start_date") != null) {
                String startDateStr = (String) payload.get("start_date");
                Date startDate = sdf.parse(startDateStr);
                promotion.setStart_date(startDate);
            }
            if (payload.get("end_date") != null) {
                String endDateStr = (String) payload.get("end_date");
                Date endDate = sdf.parse(endDateStr);
                promotion.setEnd_date(endDate);
            }
        } catch (ParseException e) {
            throw new RuntimeException("Ngày bắt đầu hoặc kết thúc không hợp lệ: " + e.getMessage());
        }

        promotionRepository.save(promotion);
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
@Transactional
public void deletePromotionById(Integer promotionId) {
    Promotions promotion = promotionRepository.findById(promotionId)
            .orElseThrow(() -> new RuntimeException("Không tìm thấy promotion"));

    Courses course = promotion.getCourse();
    if (course != null) {
        // Bỏ liên kết để orphanRemoval trigger delete
        course.setPromotion(null);
    }

    promotionRepository.delete(promotion); // xóa thực sự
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
    public Courses getCourseByPromotion(Integer id) {
        Promotions promotion = promotionRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Không tìm thấy khuyến mãi có id = " + id));

        // Quan hệ @OneToOne giữa Promotions và Courses
        return promotion.getCourse();
    }



    
}
