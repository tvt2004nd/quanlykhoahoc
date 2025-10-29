package com.example.backendAPI.service;

import java.util.Date;
import java.util.List;
import java.util.Optional; // Import Optional
import java.util.stream.Collectors;

import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.backendAPI.domain.Course; // Import Course
import com.example.backendAPI.domain.Courses;
import com.example.backendAPI.domain.Enrollments;
import com.example.backendAPI.domain.Payments;
import com.example.backendAPI.domain.Promotion; // Import Promotion
import com.example.backendAPI.domain.Promotions;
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

    // Helper method to calculate discounted price
    private Double calculateDiscountedPrice(Courses course) {
        if (course == null || course.getPrice() == null) {
            return 0.0;
        }
        Double originalPrice = course.getPrice();
        Optional<Promotions> promotionOptional = Optional.ofNullable(course.getPromotion());

        if (promotionOptional.isPresent()) {
            Promotions promotion = promotionOptional.get();
            Date currentDate = new Date();
            Date startDate = promotion.getStartDate();
            Date endDate = promotion.getEndDate();

            if (startDate != null && endDate != null && currentDate.after(startDate) && currentDate.before(endDate)) {
                if (promotion.getDiscountValue() != null) {
                    double discount = (originalPrice * promotion.getDiscountValue()) / 100.0;
                    return originalPrice - discount;
                }
            }
        }
        return originalPrice; // No active promotion or no promotion
    }


    @Transactional
    public void createPayment(Payments payment, Integer enrollmentId) {
        Enrollments enrollment = enrollmentRepository.findById(enrollmentId)
                .orElseThrow(() -> new RuntimeException("Enrollment not found with ID: " + enrollmentId));

        // Calculate discounted price for this single enrollment
        Double finalPrice = calculateDiscountedPrice(enrollment.getCourse());

        payment.setEnrollment(enrollment);
        payment.setUser(getUserLogined());
        payment.setDate(new Date());
        payment.setAmount(finalPrice); // Set the calculated final price
        enrollment.setStatus("COMPLETED");

        paymentRepository.save(payment);
        enrollmentRepository.save(enrollment);
    }

    // NEW METHOD FOR BULK PAYMENT WITHOUT DTO
    @Transactional
    public void createPaymentsForPendingEnrollments(String paymentMethod) {
        Users currentUser = getUserLogined();

        List<Enrollments> pendingEnrollments = enrollmentRepository.findByUserAndStatus(currentUser, "PENDING");

        if (pendingEnrollments.isEmpty()) {
            throw new RuntimeException("Không có đơn hàng chờ thanh toán.");
        }

        for (Enrollments enrollment : pendingEnrollments) {
            // Recalculate the price at the time of payment
            // This is crucial to ensure the correct discounted price is stored
            Double finalPrice = calculateDiscountedPrice(enrollment.getCourse());

            Payments payment = new Payments();
            payment.setEnrollment(enrollment);
            payment.setUser(currentUser);
            payment.setDate(new Date());
            payment.setPaymentMethod(paymentMethod);
            payment.setAmount(finalPrice); // *** THIS IS THE KEY CHANGE ***

            enrollment.setStatus("COMPLETED");

            paymentRepository.save(payment);
            enrollmentRepository.save(enrollment);
        }
    }
}