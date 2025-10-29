package com.example.backendAPI.service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.ZoneId;
import java.util.Calendar;
import java.util.Date;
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

       
    public Map<String, Object> getOverview() {
        Map<String, Object> overview = new HashMap<>();
        overview.put("totalUsers", userRepository.count());
        overview.put("totalTeachers", teacherRepository.count());
        overview.put("totalStudents", userRepository.countDistinctByUserRoles_Role_Name("ROLE_STUDENT"));
        overview.put("totalCourses", courseRepository.count());
        overview.put("totalRevenue", getTotalRevenue());
        overview.put("currentMonthRevenue", getCurrentMonthRevenue());
        overview.put("averageRating", getAverageRating());
        return overview;
    }

    /* =========================
       2️⃣ Tổng doanh thu (tất cả)
    ========================= */
    public BigDecimal getTotalRevenue() {
        return paymentRepository.findAll().stream()
                .filter(p -> "COMPLETED".equalsIgnoreCase(p.getEnrollment().getStatus()))
                .map(p -> BigDecimal.valueOf(p.getAmount()))
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    /* =========================
       3️⃣ Doanh thu tháng hiện tại
    ========================= */
    public BigDecimal getCurrentMonthRevenue() {
        YearMonth currentMonth = YearMonth.now();
        return paymentRepository.findAll().stream()
                .filter(p -> "COMPLETED".equalsIgnoreCase(p.getEnrollment().getStatus()))
                .filter(p -> {
                    LocalDate d = p.getDate().toInstant().atZone(ZoneId.systemDefault()).toLocalDate();
                    return YearMonth.from(d).equals(currentMonth);
                })
                .map(p -> BigDecimal.valueOf(p.getAmount()))
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    /* =========================
       4️⃣ Doanh thu theo tháng (12 tháng gần nhất)
    ========================= */
    public Map<String, BigDecimal> getMonthlyRevenueChart() {
        Map<String, BigDecimal> chart = new LinkedHashMap<>();
        LocalDate now = LocalDate.now();
        for (int i = 11; i >= 0; i--) {
            YearMonth ym = YearMonth.from(now.minusMonths(i));
            chart.put(ym.toString(), BigDecimal.ZERO);
        }

        paymentRepository.findAll().forEach(p -> {
            if (!"COMPLETED".equalsIgnoreCase(p.getEnrollment().getStatus())) return;

            LocalDate date = p.getDate().toInstant()
                    .atZone(ZoneId.systemDefault())
                    .toLocalDate();
            YearMonth ym = YearMonth.from(date);
            String key = ym.toString();
            if (chart.containsKey(key)) {
                chart.put(key, chart.get(key).add(BigDecimal.valueOf(p.getAmount())));
            }
        });

        return chart;
    }

    /* =========================
       5️⃣ Số lượng người dùng theo vai trò (chart)
    ========================= */
    public Map<String, Long> getUserRoleChart() {
        Map<String, Long> result = new LinkedHashMap<>();
        result.put("Students", userRepository.countDistinctByUserRoles_Role_Name("ROLE_STUDENT"));
        result.put("Teachers", userRepository.countDistinctByUserRoles_Role_Name("ROLE_TEACHER"));
        result.put("Admins", userRepository.countDistinctByUserRoles_Role_Name("ROLE_ADMIN"));
        return result;
    }

    /* =========================
       6️⃣ Trung bình rating tất cả khóa học
    ========================= */
    public double getAverageRating() {
        List<Comments> comments = commentRepository.findAll();
        if (comments.isEmpty()) return 0.0;

        return comments.stream()
                .filter(c -> c.getRating() > 0)
                .mapToInt(Comments::getRating)
                .average()
                .orElse(0.0);
    }

    /* =========================
       7️⃣ Top 5 khóa học bán chạy nhất
    ========================= */
    public List<Map<String, Object>> getTopCourses() {
        return courseRepository.findAll().stream()
                .sorted((c1, c2) -> Integer.compare(
                        c2.getEnrollments().size(),
                        c1.getEnrollments().size()
                ))
                .limit(5)
                .map(c -> {
                    Map<String, Object> map = new HashMap<>();
                    map.put("id", c.getId());
                    map.put("name", c.getName());
                    map.put("enrollments", c.getEnrollments().size());
                    map.put("teacher", c.getTeacher().getUser().getName());
                    map.put("price", c.getPrice());
                    map.put("image", c.getImage());
                    return map;
                })
                .collect(Collectors.toList());
    }

        /* =========================
        8️⃣ Gộp tất cả dữ liệu thống kê
        ========================= */
        public Map<String, Object> getFullDashboardData() {
            Map<String, Object> data = new HashMap<>();
            data.put("overview", getOverview());
            data.put("monthlyRevenueChart", getMonthlyRevenueChart());
            data.put("userRoleChart", getUserRoleChart());
            data.put("topCourses", getTopCourses());
            return data;
    }
    // home page cho user
    // phổ biến nhất
    public List<Courses> getMostPopularCourses() {
    List<Courses> allCourses = courseRepository.findAll();
    return allCourses.stream()
            .sorted((a, b) -> Integer.compare(b.getEnrollments().size(), a.getEnrollments().size()))
            .limit(10)
            .toList();
}
// mới ra mắt
public List<Courses> getNewestCourses() {
    return courseRepository.findAll().stream()
            .sorted((a, b) -> b.getId() - a.getId())
            .limit(10)
            .toList();
}

//Giảm giá hôm nay
public List<Courses> getTodayDiscountCourses() {
    Date now = new Date();
    return courseRepository.findAll().stream()
            .filter(c -> c.getPromotion() != null
                    && c.getPromotion().getStart_date().before(now)
                    && c.getPromotion().getEnd_date().after(now))
            .toList();
}
// đánh giá cao nhất
public List<Courses> getTopRatedCourses() {
    List<Courses> allCourses = courseRepository.findAll();

    return allCourses.stream()
            .sorted((a, b) -> Double.compare(
                    getAverageRating(b),
                    getAverageRating(a)
            ))
            .limit(10)
            .toList();
}

private double getAverageRating(Courses course) {
    List<Comments> studentComments = course.getComments().stream()
            .filter(c -> c.getUser() != null &&
                         c.getUser().getUserRoles().stream()
                            .anyMatch(r -> r.getRole().getName().equals("ROLE_STUDENT")))
            .toList();
    if (studentComments.isEmpty()) return 0;
    return studentComments.stream()
            .mapToDouble(Comments::getRating)
            .average()
            .orElse(0);
}
//Giảng viên nổi bật (bán nhiều nhất)
public List<Teachers> getTopTeachers() {
    List<Teachers> allTeachers = teacherRepository.findAll();
    return allTeachers.stream()
            .sorted((a, b) -> {
                int totalA = a.getCourses().stream().mapToInt(c -> c.getEnrollments().size()).sum();
                int totalB = b.getCourses().stream().mapToInt(c -> c.getEnrollments().size()).sum();
                return Integer.compare(totalB, totalA);
            })
            .limit(5)
            .toList();
}


}
