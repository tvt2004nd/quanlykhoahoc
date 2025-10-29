package com.example.backendAPI.service;

import java.util.Date;
import java.util.List;
import java.util.Optional;
// Import entities if they are in different packages, e.g.:

import com.example.backendAPI.domain.Courses;
import com.example.backendAPI.domain.Enrollments;
import com.example.backendAPI.domain.Payments;
import com.example.backendAPI.domain.Promotions;
import com.example.backendAPI.domain.Users;
import com.example.backendAPI.repository.CourseRepository;
import com.example.backendAPI.repository.EnrollmentRepository;
import com.example.backendAPI.repository.PaymentRepository;
import com.example.backendAPI.repository.UserRepository;

import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.backendAPI.domain.Courses;
import com.example.backendAPI.domain.Promotions;

@Service
public class PaymentService {
    private final PaymentRepository paymentRepository;
    private final UserRepository userRepository;
    private final EnrollmentRepository enrollmentRepository;
    private final CourseRepository courseRepository; // Although not directly used for fetching Course here, good to keep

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

    /**
     * Helper method to calculate the discounted price of a course.
     * It checks if there's an active promotion for the given course.
     * @param course The Course object.
     * @return The final price after applying discounts, or the original price if no active promotion.
     */
    private Double calculateDiscountedPrice(Courses course) {
        if (course == null || course.getPrice() == null) {
            return 0.0;
        }
        Double originalPrice = course.getPrice(); // This is the 'price: 120000' from your JSON
        Optional<Promotions> promotionOptional = Optional.ofNullable(course.getPromotion());

        if (promotionOptional.isPresent()) {
            Promotions promotion = promotionOptional.get();
            Date currentDate = new Date(); // Current date for comparison

            // Assuming Promotion entity fields start_date and end_date are java.util.Date
            // If they are String, you'll need parsing logic here. E.g.:
            // Date startDate = new SimpleDateFormat("yyyy-MM-dd").parse(promotion.getStartDate());
            // Date endDate = new SimpleDateFormat("yyyy-MM-dd").parse(promotion.getEndDate());
            Date startDate = promotion.getStart_date();
            Date endDate = promotion.getEnd_date();

            // Check if the current date is within the promotion's active period
            if (startDate != null && endDate != null && currentDate.after(startDate) && currentDate.before(endDate)) {
                if (promotion.getDiscountValue() != null && promotion.getDiscountValue() > 0) {
                    double discount = (originalPrice * promotion.getDiscountValue()) / 100.0;
                    return originalPrice - discount;
                }
            }
        }
        return originalPrice; // No active promotion or no promotion details, return original price
    }


    /**
     * Creates a payment for a single enrollment and marks it as COMPLETED.
     * The final amount is calculated based on active promotions.
     * @param payment The Payments object containing initial details (like method, if available).
     * @param enrollmentId The ID of the enrollment to process.
     */
    @Transactional
    public void createPayment(Payments payment, Integer enrollmentId) {
        Enrollments enrollment = enrollmentRepository.findById(enrollmentId)
                .orElseThrow(() -> new RuntimeException("Enrollment not found with ID: " + enrollmentId));

        // Get the associated course and calculate the final price (with discount)
        Courses course = enrollment.getCourse(); // Ensure this fetches the Course with its Promotion
        Double finalPrice = calculateDiscountedPrice(course);

        // Populate payment details
        payment.setEnrollment(enrollment);
        payment.setUser(getUserLogined());
        payment.setDate(new Date());
        payment.setAmount(finalPrice); // Store the calculated final price!
        // If 'payments' @RequestBody contains paymentMethod, you can use payment.getPaymentMethod()
        // Otherwise, it might be set to a default or require an additional parameter for single payments.

        enrollment.setStatus("COMPLETED"); // Mark enrollment as completed

        paymentRepository.save(payment);
        enrollmentRepository.save(enrollment);
    }

    /**
     * Processes all PENDING enrollments for the logged-in user in a single transaction.
     * Calculates the discounted price for each course at the time of payment.
     * @param paymentMethod The selected payment method (e.g., "Card", "COD", "BankTransfer").
     */
    @Transactional
    public void createPaymentsForPendingEnrollments(String paymentMethod) {
        Users currentUser = getUserLogined();

        // Find all pending enrollments for the current user.
        // Ensure this query also eagerly fetches Course and Promotion if not already handled by entity mappings.
        List<Enrollments> pendingEnrollments = enrollmentRepository.findByUserAndStatus(currentUser, "PENDING");

        if (pendingEnrollments.isEmpty()) {
            throw new RuntimeException("Không có đơn hàng chờ thanh toán.");
        }

        for (Enrollments enrollment : pendingEnrollments) {
            // Recalculate the price for each course to ensure the latest discount is applied
            // and the correct amount is stored in the payment record.
            Courses course = enrollment.getCourse(); // Get the associated Course (should include promotion)
            Double finalPrice = calculateDiscountedPrice(course); // Calculate final price

            Payments payment = new Payments();
            payment.setEnrollment(enrollment);
            payment.setUser(currentUser);
            payment.setDate(new Date());
            payment.setPaymentMethod(paymentMethod); // Set the payment method from the request
            payment.setAmount(finalPrice); // Store the calculated final price!

            enrollment.setStatus("COMPLETED"); // Mark enrollment as completed

            paymentRepository.save(payment);
            enrollmentRepository.save(enrollment);
        }
    }
}