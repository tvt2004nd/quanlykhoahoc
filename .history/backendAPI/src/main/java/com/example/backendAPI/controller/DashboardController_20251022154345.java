package com.example.backendAPI.controller;

import java.util.Map;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.backendAPI.service.DashboardService;

@RestController
public class DashboardController {
    private final DashboardService dashboardService;

    public DashboardController(DashboardService dashboardService) {
        this.dashboardService = dashboardService;
    }
     @GetMapping("/dashboard/teacher/total-course")
    public Long getTotalCourse() {
        return dashboardService.totalCourseOfTeacher();
    }

    // Tổng số học viên đăng ký theo tháng
    @GetMapping("/dashboard/teacher/total-student-monthly")
    public Map<Integer, Long> getTotalStudentMonthly() {
        return dashboardService.totalStudentMonthly();
    }

    
    @GetMapping("/dashboard/teacher/total-student-register-monthly")
    public Map<Integer, Long> getTotalStudentRegisterMonthly() {
        return dashboardService.totalStudentRegisterMonthly();
    }

    // Doanh thu theo tháng
    @GetMapping("/dashboard/teacher/total-revenue-monthly")
    public Map<Integer, Double> getTotalRevenueMonthly() {
        return dashboardService.totalRevenueMonthly();
    }

    // Tổng học viên theo khóa học
    @GetMapping("/dashboard/teacher/total-student-by-course")
    public Map<String, Long> getTotalStudentByCourse() {
        return dashboardService.totalStudentByCourse();
    }

    // Điểm trung bình theo khóa học
    @GetMapping("/dashboard/teacher/average-rating-by-course")
    public Map<String, Double> getAverageRatingByCourse() {
        return dashboardService.averageRatingByCourse();
    }
     @GetMapping("/dashboard/teacher/total-student")
    public Long getTotalStudentsOfTeacher() {
        return dashboardService.totalStudentsOfTeacher();
    }
}
