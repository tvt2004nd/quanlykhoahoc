package com.example.backendAPI.service;

import java.util.Optional;

import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;

import com.example.backendAPI.domain.Teachers;
import com.example.backendAPI.domain.Users;
import com.example.backendAPI.repository.CourseRepository;
import com.example.backendAPI.repository.EnrollmentRepository;
import com.example.backendAPI.repository.PaymentRepository;
import com.example.backendAPI.repository.TeacherRepository;
import com.example.backendAPI.repository.UserRepository;

@Service
public class DashboardService {
    private  final  CourseRepository courseRepository;
    private final UserRepository userRepository;
    private final EnrollmentRepository enrRepository;
    private final PaymentRepository paymentRepository;
    private final TeacherRepository teacherRepository;


    public DashboardService(CourseRepository courseRepository, EnrollmentRepository enrRepository, PaymentRepository paymentRepository, TeacherRepository teacherRepository, UserRepository userRepository) {
        this.courseRepository = courseRepository;
        this.enrRepository = enrRepository;
        this.paymentRepository = paymentRepository;
        this.teacherRepository = teacherRepository;
        this.userRepository = userRepository;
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
    public Long totalStudentRegisterMonthly();
}
