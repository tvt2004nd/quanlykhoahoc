package com.example.backendAPI.controller;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.backendAPI.domain.Courses;
import com.example.backendAPI.domain.Teachers;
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

    // Doanh thu theo tháng
    @GetMapping("/dashboard/teacher/total-revenue-monthly")
    public Map<Integer, Double> getTotalRevenueMonthly() {
        return dashboardService.totalRevenueMonthly();
    }

    // Tổng doanh thu của tất cả các khóa học
    @GetMapping("/dashboard/teacher/total-overall-revenue")
    public Double getTotalOverallRevenue() {
        return dashboardService.totalRevenue();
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
     @GetMapping("/admin/statistics/overview")
    public ResponseEntity<Map<String, Object>> getOverview() {
        return ResponseEntity.ok(dashboardService.getOverview());
    }

    /* =========================
       2️⃣ Tổng doanh thu (tất cả)
    ========================= */
    @GetMapping("/admin/statistics/revenue/total")
    public ResponseEntity<BigDecimal> getTotalRevenue() {
        return ResponseEntity.ok(dashboardService.getTotalRevenue());
    }

    /* =========================
       3️⃣ Doanh thu tháng hiện tại
    ========================= */
    @GetMapping("/admin/statistics/revenue/current-month")
    public ResponseEntity<BigDecimal> getCurrentMonthRevenue() {
        return ResponseEntity.ok(dashboardService.getCurrentMonthRevenue());
    }

    /* =========================
       4️⃣ Doanh thu 12 tháng gần nhất (Chart)
    ========================= */
    @GetMapping("/admin/statistics/revenue/monthly-chart")
    public ResponseEntity<Map<String, BigDecimal>> getMonthlyRevenueChart() {
        return ResponseEntity.ok(dashboardService.getMonthlyRevenueChart());
    }

    /* =========================
       5️⃣ Biểu đồ người dùng theo vai trò
    ========================= */
    @GetMapping("/admin/statistics/users/roles")
    public ResponseEntity<Map<String, Long>> getUserRoleChart() {
        return ResponseEntity.ok(dashboardService.getUserRoleChart());
    }

    /* =========================
       6️⃣ Trung bình đánh giá khóa học
    ========================= */
    @GetMapping("/admin/statistics/average-rating")
    public ResponseEntity<Double> getAverageRating() {
        return ResponseEntity.ok(dashboardService.getAverageRating());
    }

    /* =========================
       7️⃣ Top 5 khóa học bán chạy nhất
    ========================= */
    @GetMapping("/admin/statistics/top-courses")
    public ResponseEntity<List<Map<String, Object>>> getTopCourses() {
        return ResponseEntity.ok(dashboardService.getTopCourses());
    }

    /* =========================
       8️⃣ Dashboard tổng hợp (cho trang admin)
    ========================= */
    @GetMapping("/admin/statistics/dashboard")
    public ResponseEntity<Map<String, Object>> getFullDashboardData() {
        return ResponseEntity.ok(dashboardService.getFullDashboardData());
    }
    @GetMapping("/general/courses/popular")
    public ResponseEntity<List<Courses>> getPopularCourses() {
        return ResponseEntity.ok(dashboardService.getMostPopularCourses());
    }

    @GetMapping("/general/courses/newest")
    public ResponseEntity<List<Courses>> getNewestCourses() {
        return ResponseEntity.ok(dashboardService.getNewestCourses());
    }

    @GetMapping("/general/courses/discount-today")
    public ResponseEntity<List<Courses>> getTodayDiscountCourses() {
        return ResponseEntity.ok(dashboardService.getTodayDiscountCourses());
    }

    @GetMapping("/general/courses/top-rated")
    public ResponseEntity<List<Courses>> getTopRatedCourses() {
        return ResponseEntity.ok(dashboardService.getTopRatedCourses());
    }

    @GetMapping("/general/courses/top-teachers")
    public ResponseEntity<List<Teachers>> getTopTeachers() {
        return ResponseEntity.ok(dashboardService.getTopTeachers());
    }
}