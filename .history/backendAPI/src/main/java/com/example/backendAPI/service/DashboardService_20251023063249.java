package com.example.backendAPI.service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.ZoneId;
import java.util.Calendar;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.TreeMap;
import java.util.stream.Collectors;

import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;

import com.example.backendAPI.domain.Comments;
import com.example.backendAPI.domain.Courses;
import com.example.backendAPI.domain.Enrollments;
import com.example.backendAPI.domain.Payments;
import com.example.backendAPI.domain.Teachers;
import com.example.backendAPI.domain.Users;
import com.example.backendAPI.repository.CommentRepository;
import com.example.backendAPI.repository.CourseRepository;
import com.example.backendAPI.repository.EnrollmentRepository;
import com.example.backendAPI.repository.PaymentRepository;
import com.example.backendAPI.repository.TeacherRepository;
import com.example.backendAPI.repository.UserRepository;

@Service
public class DashboardService {
    private  final  CourseRepository courseRepository;
    private final UserRepository userRepository;
    private final EnrollmentRepository enrollmentRepository;
    private final PaymentRepository paymentRepository;
    private final TeacherRepository teacherRepository;
    private final CommentRepository commentRepository;


    public DashboardService(CourseRepository courseRepository, EnrollmentRepository enrRepository, PaymentRepository paymentRepository, TeacherRepository teacherRepository, UserRepository userRepository,CommentRepository commentRepository) {
        this.courseRepository = courseRepository;
        this.enrollmentRepository = enrRepository;
        this.paymentRepository = paymentRepository;
        this.teacherRepository = teacherRepository;
        this.userRepository = userRepository;
        this.commentRepository=commentRepository;
    }
    public Users getUserLogined() {
    Object principal = SecurityContextHolder.getContext().getAuthentication().getPrincipal();
    String username;

    if (principal instanceof UserDetails) {
        username = ((UserDetails) principal).getUsername();
    } else {
        username = principal.toString();
    }

    System.out.println("Principal: " + principal);
    System.out.println("Username/email from principal: " + username);

    Optional<Users> user = userRepository.findByEmail(username);
    if (user.isEmpty()) {
        throw new RuntimeException("User not found with email: " + username);
    }
    return user.get();
}
    private Teachers getTeacher() {
        return getUserLogined().getTeacher();
    }
    public Long totalCourseOfTeacher(){
        Users user=getUserLogined();
        Teachers teacher = teacherRepository.findByUser_Id(user.getId())
        .orElseThrow(() -> new RuntimeException("Không tìm thấy giáo viên cho user này"));
        long totalCourse =courseRepository.countByTeacher_Id(teacher.getId());
        return totalCourse;
    }
        public Map<Integer, Double> totalRevenueMonthly() {
                Teachers teacher = getTeacher();
                List<Payments> payments = paymentRepository.findAll();

                return payments.stream()
                    .filter(p -> {
                        if (p.getEnrollment() == null || p.getEnrollment().getCourse() == null) return false;
                        Courses course = p.getEnrollment().getCourse();
                        return course.getTeacher() != null && course.getTeacher().getId() == teacher.getId();
                    })
                    .collect(Collectors.groupingBy(
                        p -> {
                            Calendar cal = Calendar.getInstance();
                            cal.setTime(p.getDate());
                            return cal.get(Calendar.MONTH) + 1; // tháng (1-12)
                        },
                        Collectors.summingDouble(Payments::getAmount)
                    ));
            }

     public Map<Integer, Long> totalStudentMonthly() {
        Users currentUser = getUserLogined();
        if (currentUser.getTeacher() == null) {
            throw new RuntimeException("Người dùng hiện tại không phải giáo viên");
        }

        Integer teacherId = currentUser.getTeacher().getId();

        List<Enrollments> enrollments =
                enrollmentRepository.findByCourse_Teacher_IdAndStatus(teacherId, "COMPLETED");

        Map<Integer, Long> studentByMonth = enrollments.stream()
                .collect(Collectors.groupingBy(
                        e -> {
                            Calendar cal = Calendar.getInstance();
                            cal.setTime(e.getDate());
                            return cal.get(Calendar.MONTH) + 1;
                        },
                        Collectors.counting()
                ));

        // Thêm tháng không có dữ liệu = 0
        for (int i = 1; i <= 12; i++) {
            studentByMonth.putIfAbsent(i, 0L);
        }

        return new TreeMap<>(studentByMonth);
    }

    
     // Tổng số học viên đăng ký theo khóa học
     
    public Map<String, Long> totalStudentByCourse() {
        Users currentUser = getUserLogined();
        if (currentUser.getTeacher() == null) {
            throw new RuntimeException("Người dùng hiện tại không phải giáo viên");
        }

        Integer teacherId = currentUser.getTeacher().getId();

        List<Enrollments> enrollments =
                enrollmentRepository.findByCourse_Teacher_IdAndStatus(teacherId, "COMPLETED");

        return enrollments.stream()
                .collect(Collectors.groupingBy(
                        e -> e.getCourse().getName(),
                        Collectors.counting()
                ));
    }

    
     //Điểm đánh giá trung bình theo khóa học
     
    public Map<String, Double> averageRatingByCourse() {
    Users currentUser = getUserLogined();
    if (currentUser.getTeacher() == null) {
        throw new RuntimeException("Người dùng hiện tại không phải giáo viên");
    }

    Integer teacherId = currentUser.getTeacher().getId();

    // Lấy danh sách tất cả các khóa học của giáo viên
    List<Courses> courses = courseRepository.findByTeacher_Id(teacherId);

    Map<String, Double> avgRatings = new HashMap<>();

    for (Courses course : courses) {
        // Lọc chỉ lấy comment chính (parentComment == null)
        List<Comments> mainComments = course.getComments().stream()
                .filter(c -> c.getParentComment() == null)
                .filter(c -> c.getRating() > 0) // có sao thật
                .collect(Collectors.toList());

        double avg = 0.0;
        if (!mainComments.isEmpty()) {
            avg = mainComments.stream()
                    .mapToInt(Comments::getRating)
                    .average()
                    .orElse(0.0);
        }

        avgRatings.put(course.getName(), avg);
    }

    return avgRatings;
}

    public Long totalStudentsOfTeacher() {
        Users currentUser = getUserLogined();
        if (currentUser.getTeacher() == null) {
            throw new RuntimeException("Người dùng hiện tại không phải giáo viên");
        }

        Integer teacherId = currentUser.getTeacher().getId();

        List<Enrollments> enrollments =
                enrollmentRepository.findByCourse_Teacher_IdAndStatus(teacherId, "COMPLETED");

        // Lấy danh sách user duy nhất (distinct)
        return enrollments.stream()
                .map(e -> e.getUser().getId())
                .distinct()
                .count();
    }
     public Double totalRevenue() {
    Teachers teacher = getTeacher();
    List<Payments> payments = paymentRepository.findAll();

    return payments.stream()
        .filter(p -> {
            Enrollments enrollment = p.getEnrollment();
            if (enrollment == null) return false;

            Courses course = enrollment.getCourse();
            if (course == null) return false;

            Teachers courseTeacher = course.getTeacher();
            return courseTeacher != null && courseTeacher.getId() == teacher.getId();
        })
        .mapToDouble(Payments::getAmount)
        .sum();
}
 public Double totalOverallRevenueOfTeacher() {
        Users currentUser = getUserLogined();
        if (currentUser.getTeacher() == null) {
            throw new RuntimeException("Người dùng hiện tại không phải giáo viên");
        }

        Integer teacherId = currentUser.getTeacher().getId();

        List<Enrollments> enrollments =
                enrollmentRepository.findByCourse_Teacher_IdAndStatus(teacherId, "COMPLETED");

        return enrollments.stream()
                .filter(e -> e.getPayment() != null && e.getPayment().getAmount() > 0)
                .mapToDouble(e -> e.getPayment().getAmount())
                .sum();
    }

        // 👤 Tổng số user
    public long getTotalUsers() {
        return userRepository.count();
    }

    // 👩‍🏫 Tổng số giảng viên
    public long getTotalTeachers() {
        return userRepository.countDistinctByUserRoles_Role_Name("ROLE_TEACHER");
    }

    // 👨‍🎓 Tổng số học viên
    public long getTotalStudents() {
        return userRepository.countDistinctByUserRoles_Role_Name("ROLE_STUDENT");
    }

    // 🎓 Tổng số khóa học
    public long getTotalCourses() {
        return courseRepository.count();
    }

    // 💰 Tổng doanh thu
    public BigDecimal getTotalRevenue() {
        return paymentRepository.findAll().stream()
                .filter(p -> "COMPLETED".equalsIgnoreCase(p.getStatus()))
                .map(Payments::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    // 💵 Doanh thu theo tháng (12 tháng gần nhất)
    public Map<String, BigDecimal> getMonthlyRevenue() {
        LocalDate now = LocalDate.now();
        YearMonth startMonth = YearMonth.from(now.minusMonths(11));

        Map<String, BigDecimal> monthlyRevenue = new LinkedHashMap<>();

        for (int i = 0; i < 12; i++) {
            YearMonth ym = startMonth.plusMonths(i);
            monthlyRevenue.put(ym.toString(), BigDecimal.ZERO);
        }

        List<Payments> completed = paymentRepository.findAll().stream()
                .filter(p -> "COMPLETED".equalsIgnoreCase(p.getStatus()))
                .toList();

        for (Payments p : completed) {
            LocalDate date = p.getPaymentDate().toInstant()
                    .atZone(ZoneId.systemDefault()).toLocalDate();
            YearMonth ym = YearMonth.from(date);

            String key = ym.toString();
            if (monthlyRevenue.containsKey(key)) {
                monthlyRevenue.put(key, monthlyRevenue.get(key).add(p.getAmount()));
            }
        }

        return monthlyRevenue;
    }

    // 🛍️ Top 5 khóa học bán chạy nhất
    public List<Map<String, Object>> getTopCoursesByEnrollment() {
        return enrollmentRepository.findAll().stream()
                .collect(Collectors.groupingBy(e -> e.getCourse().getTitle(), Collectors.counting()))
                .entrySet().stream()
                .sorted(Map.Entry.<String, Long>comparingByValue().reversed())
                .limit(5)
                .map(entry -> Map.of("courseTitle", entry.getKey(), "count", entry.getValue()))
                .collect(Collectors.toList());
    }

    // ⭐ Khóa học được đánh giá cao nhất
    public List<Map<String, Object>> getTopRatedCourses() {
        return commentRepository.findAll().stream()
                .filter(c -> c.getCourse() != null && c.getRating() > 0)
                .collect(Collectors.groupingBy(c -> c.getCourse().getTitle(),
                        Collectors.averagingDouble(Comments::getRating)))
                .entrySet().stream()
                .sorted(Map.Entry.<String, Double>comparingByValue().reversed())
                .limit(5)
                .map(entry -> Map.of("courseTitle", entry.getKey(), "averageRating", entry.getValue()))
                .collect(Collectors.toList());
    }
}
