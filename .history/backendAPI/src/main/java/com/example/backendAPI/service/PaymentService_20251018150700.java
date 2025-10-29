package com.example.backendAPI.service;

import java.util.Date;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.backendAPI.domain.Enrollments;
import com.example.backendAPI.domain.Payments;
import com.example.backendAPI.domain.Users;
import com.example.backendAPI.repository.CourseRepository;
import com.example.backendAPI.repository.EnrollmentRepository;
import com.example.backendAPI.repository.PaymentRepository;
import com.example.backendAPI.repository.UserRepository;

@Service
public class PaymentService {
    private final PaymentRepository paymentRepository;
    private final UserRepository userRepository;
    private final EnrollmentRepository enrollmentRepository;
    private final CourseRepository courseRepository;


    public PaymentService(PaymentRepository paymentRepository, UserRepository userRepository,
                          EnrollmentRepository enrollmentRepository, CourseRepository courseRepository) {
        this.paymentRepository = paymentRepository;
        this.enrollmentRepository = enrollmentRepository;
        this.userRepository = userRepository;
        this.courseRepository = courseRepository;

    }

    public Users getUserLogined() {
        Object principal = SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        String username;

        if (principal instanceof UserDetails) {
            username = ((UserDetails) principal).getUsername();
        } else {
            username = principal.toString();
        }

        return userRepository.findByEmail(username)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy user có email: " + username));
    }

    public List<Payments> getAllPaymentForStudent() {
        return paymentRepository.findByUser(getUserLogined());
    }

    @Transactional
    public void createPayment(Payments payment, Integer enrollmentId) {
        Enrollments enrollment = enrollmentRepository.findById(enrollmentId)
                .orElseThrow(() -> new RuntimeException("Enrollment not found with ID: " + enrollmentId));

        payment.setEnrollment(enrollment);
        payment.setUser(getUserLogined());
        payment.setDate(new Date());
        enrollment.setStatus("COMPLETED");

        paymentRepository.save(payment);
        enrollmentRepository.save(enrollment);
    }

    // NEW METHOD FOR BULK PAYMENT WITHOUT DTO
    @Transactional
    public void createPaymentsForPendingEnrollments(String paymentMethod) {
        Users currentUser = getUserLogined();

        // Find all pending enrollments for the current user
        List<Enrollments> pendingEnrollments = enrollmentRepository.findByUserAndStatus(currentUser, "PENDING");

        if (pendingEnrollments.isEmpty()) {
            throw new RuntimeException("Không có đơn hàng chờ thanh toán.");
        }

        for (Enrollments enrollment : pendingEnrollments) {
            Payments payment = new Payments();
            payment.setEnrollment(enrollment);
            payment.setUser(currentUser);
            payment.setDate(new Date());
            payment.setMethod(paymentMethod); 

            payment.setAmount(enrollment.getCourse().getPrice());

            enrollment.setStatus("COMPLETED"); // Mark as completed

            paymentRepository.save(payment);
            enrollmentRepository.save(enrollment);
        }
    }
}