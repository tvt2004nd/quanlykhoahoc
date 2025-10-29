package com.example.backendAPI.service;

import java.util.Date;
import java.util.List;
import java.util.Map;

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
 @Transactional
    public void createPayment(Map<String, Object> payload, Integer enrollmentId) {
        Users user = getUserLogined();

        double amount = Double.parseDouble(payload.get("amount").toString());
        String method = payload.get("method").toString();

        Payments payment = new Payments();
        payment.setAmount(amount);
        payment.setMethod(method);
        payment.setDate(new Date());
        payment.setUser(user);

        Enrollments enrollment = enrollmentRepository.findById(enrollmentId)
                .orElseThrow(() -> new RuntimeException("Enrollment not found with ID: " + enrollmentId));

        payment.setEnrollment(enrollment);
        enrollment.setStatus("COMPLETED");

        paymentRepository.save(payment);
        enrollmentRepository.save(enrollment);
    }
        public List<Payments> getPaymentsByUserId(Integer userId) {
        Users user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy người dùng có ID: " + userId));

        return paymentRepository.findByUserOrderByDateDesc(user);
    }
    // lấy paymment cho admin
    public List<Payments> getAllPayment(){
        List<Payments> payments = paymentRepository.findAll();
        return  payments;
    }
}



