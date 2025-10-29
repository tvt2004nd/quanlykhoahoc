package com.example.backendAPI.service;

import java.text.SimpleDateFormat;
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

        // @Transactional
        // public void createPayment(Payments payment, Integer enrollmentId) {
        //     Enrollments enrollment = enrollmentRepository.findById(enrollmentId)
        //             .orElseThrow(() -> new RuntimeException("Enrollment not found with ID: " + enrollmentId));

        //     payment.setEnrollment(enrollment);
        //     payment.setUser(getUserLogined());
        //     payment.setDate(new Date());
        //     enrollment.setStatus("COMPLETED");

        //     paymentRepository.save(payment);
        //     enrollmentRepository.save(enrollment);
        // }
@Transactional
public void createPayment(Map<String, Object> payload, Integer enrollmentId) {
    Enrollments enrollment = enrollmentRepository.findById(enrollmentId)
            .orElseThrow(() -> new RuntimeException("Enrollment not found with ID: " + enrollmentId));

    Payments payment = new Payments();
    payment.setEnrollment(enrollment);
    payment.setUser(getUserLogined());

    // Date
    if (payload.containsKey("date")) {
        try {
            String dateStr = payload.get("date").toString();
            SimpleDateFormat formatter = new SimpleDateFormat("yyyy-MM-dd");
            payment.setDate(formatter.parse(dateStr));
        } catch (Exception e) {
            payment.setDate(new Date());
        }
    } else {
        payment.setDate(new Date());
    }

    // Amount
    if (payload.containsKey("amount")) {
        payment.setAmount(Double.parseDouble(payload.get("amount").toString()));
    } else {
        throw new RuntimeException("Amount không được để trống");
    }

    // Method
    if (payload.containsKey("method")) {
        payment.setMethod(payload.get("method").toString());
    } else {
        throw new RuntimeException("Method không được để trống");
    }

    // Cập nhật trạng thái enrollment
    enrollment.setStatus("COMPLETED");

    paymentRepository.save(payment);
    enrollmentRepository.save(enrollment);
}


}
