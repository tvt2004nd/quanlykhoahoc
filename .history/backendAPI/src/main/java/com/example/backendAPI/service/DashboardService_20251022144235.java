package com.example.backendAPI.service;

import org.springframework.stereotype.Service;

import com.example.backendAPI.repository.CourseRepository;
import com.example.backendAPI.repository.EnrollmentRepository;
import com.example.backendAPI.repository.PaymentRepository;
import com.example.backendAPI.repository.UserRepository;

@Service
public class DashboardService {
    private  final  CourseRepository courseRepository;
    private final UserRepository userRepository;
    private final EnrollmentRepository enrRepository;
    private final PaymentRepository paymentRepository;

    public DashboardService(CourseRepository courseRepository, EnrollmentRepository enrRepository, PaymentRepository paymentRepository, UserRepository userRepository) {
        this.courseRepository = courseRepository;
        this.enrRepository = enrRepository;
        this.paymentRepository = paymentRepository;
        this.userRepository = userRepository;
    }
    public Long totalCourseOfTeacher(){
        Users user = 
    }
}
