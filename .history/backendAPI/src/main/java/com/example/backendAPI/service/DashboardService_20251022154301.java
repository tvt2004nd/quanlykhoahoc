package com.example.backendAPI.service;

import java.time.ZoneId;
import java.util.Calendar;
import java.util.Date;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.TreeMap;
import java.util.stream.Collectors;

import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;

import com.example.backendAPI.domain.Comments;
import com.example.backendAPI.domain.Enrollments;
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
    public Long totalCourseOfTeacher(){
        Users user=getUserLogined();
        Teachers teacher = teacherRepository.findByUser_Id(user.getId())
        .orElseThrow(() -> new RuntimeException("Không tìm thấy giáo viên cho user này"));
        long totalCourse =courseRepository.countByTeacher_Id(teacher.getId());
        return totalCourse;
    }
     public Map<Integer, Long> totalStudentRegisterMonthly() {
         Users user=getUserLogined();
        Teachers teacher = teacherRepository.findByUser_Id(user.getId())
        .orElseThrow(() -> new RuntimeException("Không tìm thấy giáo viên cho user này"));
        List<Enrollments> enrollments =enrollmentRepository.findByCourse_Teacher_IdAndStatus(teacher.getId(), "COMPLETED");

        // Nhóm theo tháng
        Map<Integer, Long> result = enrollments.stream()
                .collect(Collectors.groupingBy(
                        e -> e.getDate().toInstant().atZone(ZoneId.systemDefault()).getMonthValue(),
                        Collectors.counting()
                ));

        // Đảm bảo có đủ 12 tháng (tháng không có = 0)
        for (int i = 1; i <= 12; i++) {
            result.putIfAbsent(i, 0L);
        }

        return result;
    }
        public Map<Integer, Double> totalRevenueMonthly() {
        // Lấy giáo viên hiện tại
        Users currentUser = getUserLogined();
        if (currentUser.getTeacher() == null) {
            throw new RuntimeException("Người dùng hiện tại không phải giáo viên");
        }

        Integer teacherId = currentUser.getTeacher().getId();

        // Lấy các enrollment đã hoàn thành của giáo viên
        List<Enrollments> enrollments =
                enrollmentRepository.findByCourse_Teacher_IdAndStatus(teacherId, "COMPLETED");

        // Gom nhóm theo tháng dựa trên date của enrollment hoặc payment
        Map<Integer, Double> revenueByMonth = enrollments.stream()
                .filter(e -> e.getPayment() != null && e.getPayment().getAmount() > 0)
                .collect(Collectors.groupingBy(
                        e -> {
                            Date paymentDate = e.getPayment().getDate(); // dùng ngày của payment
                            Calendar cal = Calendar.getInstance();
                            cal.setTime(paymentDate);
                            return cal.get(Calendar.MONTH) + 1; // +1 vì Calendar.MONTH đếm từ 0
                        },
                        Collectors.summingDouble(e -> e.getPayment().getAmount())
                ));

        // Bổ sung tháng không có dữ liệu = 0.0
        for (int i = 1; i <= 12; i++) {
            revenueByMonth.putIfAbsent(i, 0.0);
        }

        // Sắp xếp thứ tự tháng tăng dần
        return new TreeMap<>(revenueByMonth);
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

        List<Comments> comments = commentRepository.findByCourse_Teacher_Id(teacherId);

        return comments.stream()
                .collect(Collectors.groupingBy(
                        c -> c.getCourse().getName(),
                        Collectors.averagingInt(Comments::getRating)
                ));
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
}
