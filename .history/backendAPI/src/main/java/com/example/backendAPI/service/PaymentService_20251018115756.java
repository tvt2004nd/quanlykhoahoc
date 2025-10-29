package com.example.backendAPI.service;

import java.math.BigDecimal;
import java.util.Date;
import java.util.List;
import java.util.Optional;
import java.util.UUID; // For generating unique order IDs

import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.backendAPI.domain.Courses;
import com.example.backendAPI.domain.Enrollments;
import com.example.backendAPI.domain.Payments;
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

    // Mock payment gateway services
    private final VnPayService vnPayService;
    private final MomoService momoService;

    public PaymentService(PaymentRepository paymentRepository, UserRepository userRepository,
                          EnrollmentRepository enrollmentRepository, CourseRepository courseRepository,
                          VnPayService vnPayService, MomoService momoService) { // Inject new services
        this.paymentRepository = paymentRepository;
        this.enrollmentRepository = enrollmentRepository;
        this.userRepository = userRepository;
        this.courseRepository = courseRepository;
        this.vnPayService = vnPayService;
        this.momoService = momoService;
    }

    public Users getUserLogined() {
        Object principal = SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        String username;

        if (principal instanceof UserDetails) {
            username = ((UserDetails) principal).getUsername();
        } else {
            username = principal.toString();
        }

        Optional<Users> user = userRepository.findByEmail(username);
        if (user.isEmpty()) {
            throw new RuntimeException("Không tìm thấy teacher có email: " + username + " đang đăng nhập.");
        }
        return user.get();
    }

    public List<Payments> getAllPaymentForStudent() {
        return paymentRepository.findByUser(getUserLogined());
    }

    @Transactional
    public void createPayment(Payments payment, Integer enrollmentId) {
        Optional<Enrollments> enrollmentOpt = enrollmentRepository.findById(enrollmentId);
        if (enrollmentOpt.isPresent()) {
            payment.setEnrollment(enrollmentOpt.get());
            payment.setUser(getUserLogined());
            payment.setDate(new Date());
            enrollmentOpt.get().setStatus("COMPLETED");
            paymentRepository.save(payment);
            enrollmentRepository.save(enrollmentOpt.get());
        } else {
            throw new RuntimeException("Enrollment not found with ID: " + enrollmentId);
        }
    }

    // --- New method for handling multiple enrollments checkout ---
    @Transactional
    public PaymentResponse processCheckout(List<Integer> enrollmentIds, String paymentMethod) {
        Users currentUser = getUserLogined();
        BigDecimal totalAmount = BigDecimal.ZERO;
        String orderInfo = "Thanh toan khoa hoc"; // Generic order info

        // Validate enrollments and calculate total amount
        for (Integer enrollId : enrollmentIds) {
            Optional<Enrollments> enrollmentOpt = enrollmentRepository.findById(enrollId);
            if (enrollmentOpt.isEmpty() || !enrollmentOpt.get().getStudentId().equals(currentUser.getUserId())) {
                throw new RuntimeException("Enrollment not found or does not belong to the current user: " + enrollId);
            }
            Enrollments enrollment = enrollmentOpt.get();

            if (!"PENDING".equalsIgnoreCase(enrollment.getStatus())) {
                throw new RuntimeException("Enrollment " + enrollId + " is not in PENDING status.");
            }

            Courses course = courseRepository.findById(enrollment.getCourseId())
                                .orElseThrow(() -> new RuntimeException("Course not found for enrollment: " + enrollId));

            BigDecimal coursePrice = course.getPrice();
            BigDecimal finalPrice = coursePrice;

            if (course.getPromotion() != null) {
                Promotions promotion = course.getPromotion();
                Date currentDate = new Date();
                if (currentDate.after(promotion.getStart_date()) && currentDate.before(promotion.getEnd_date())) {
                    BigDecimal discountValue = promotion.getDiscount_value();
                    BigDecimal discountAmount = coursePrice.multiply(discountValue).divide(BigDecimal.valueOf(100));
                    finalPrice = coursePrice.subtract(discountAmount);
                }
            }
            totalAmount = totalAmount.add(finalPrice);
        }

        String transactionRef = UUID.randomUUID().toString(); // Unique reference for the transaction

        // --- Payment Gateway Integration Logic ---
        PaymentResponse response = new PaymentResponse();

        if ("vnpay".equalsIgnoreCase(paymentMethod)) {
            // Call VNPAY service to get QR code or redirect URL
            // Assuming vnPayService.createPayment has logic to return either QR or redirect
            response = vnPayService.createPayment(totalAmount, orderInfo, transactionRef);
        } else if ("momo".equalsIgnoreCase(paymentMethod)) {
            // Call MoMo service
            response = momoService.createPayment(totalAmount, orderInfo, transactionRef);
        } else if ("zalopay".equalsIgnoreCase(paymentMethod)) {
            // Simulate ZaloPay QR
            response.setQrCodeUrl("https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=ZALOPAY_MOCK_PAYMENT_" + transactionRef + "_AMOUNT_" + totalAmount.intValue());
            response.setMessage("Quét mã QR để thanh toán bằng ZaloPay.");
        } else if ("bank_transfer".equalsIgnoreCase(paymentMethod)) {
            // For bank transfer, no QR or redirect, just a message and completion
            // For this example, let's just complete them instantly to simplify.
            for (Integer enrollId : enrollmentIds) {
                Enrollments enrollment = enrollmentRepository.findById(enrollId).get();
                enrollment.setStatus("COMPLETED");
                enrollmentRepository.save(enrollment);

                Payments payment = new Payments();
                payment.setEnrollment(enrollment);
                payment.setUser(currentUser);
                payment.setDate(new Date());
                payment.setMethod(paymentMethod);
                Courses course = courseRepository.findById(enrollment.getCourseId()).get();
                BigDecimal itemPrice = course.getPrice();
                if (course.getPromotion() != null) {
                    Promotions promotion = course.getPromotion();
                    Date currentDate = new Date();
                    if (currentDate.after(promotion.getStart_date()) && currentDate.before(promotion.getEnd_date())) {
                         BigDecimal discountValue = promotion.getDiscount_value();
                         BigDecimal discountAmount = itemPrice.multiply(discountValue).divide(BigDecimal.valueOf(100));
                         itemPrice = itemPrice.subtract(discountAmount);
                    }
                }
                payment.setAmount(itemPrice);
                paymentRepository.save(payment);
            }
            response.setMessage("Đơn hàng đã được ghi nhận. Vui lòng chuyển khoản ngân hàng.");
            return response;
        } else {
            throw new RuntimeException("Unsupported payment method: " + paymentMethod);
        }
        
        // If a payment gateway redirect/QR is initiated, update enrollments to 'PENDING_GATEWAY_PAYMENT'
        for (Integer enrollId : enrollmentIds) {
            Enrollments enrollment = enrollmentRepository.findById(enrollId).get();
            enrollment.setStatus("PENDING_GATEWAY_PAYMENT");
            enrollmentRepository.save(enrollment);
        }

        return response;
    }

    // Inner class to encapsulate payment response
    public static class PaymentResponse {
        private String paymentUrl; // For redirection
        private String qrCodeUrl; // For displaying QR
        private String message; // General message

        // Getters and Setters
        public String getPaymentUrl() { return paymentUrl; }
        public void setPaymentUrl(String paymentUrl) { this.paymentUrl = paymentUrl; }
        public String getQrCodeUrl() { return qrCodeUrl; }
        public void setQrCodeUrl(String qrCodeUrl) { this.qrCodeUrl = qrCodeUrl; }
        public String getMessage() { return message; }
        public void setMessage(String message) { this.message = message; }
    }
}

// --- Mock VNPAY Service ---
@Service
class VnPayService {
    public PaymentService.PaymentResponse createPayment(BigDecimal amount, String orderInfo, String transactionRef) {
        PaymentService.PaymentResponse response = new PaymentService.PaymentResponse();
        // In a real scenario, this would involve calling VNPAY APIs and generating a QR code or redirect URL.
        // For demonstration, we'll return a mock QR code URL.
        response.setQrCodeUrl("https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=VNPAY_MOCK_PAYMENT_" + transactionRef + "_AMOUNT_" + amount.intValue());
        response.setMessage("Quét mã QR để thanh toán bằng VNPAY.");
        return response;
    }
}

// --- Mock MoMo Service ---
@Service
class MomoService {
    public PaymentService.PaymentResponse createPayment(BigDecimal amount, String orderInfo, String transactionRef) {
        PaymentService.PaymentResponse response = new PaymentService.PaymentResponse();
        // In a real scenario, this would involve calling MoMo APIs.
        // MoMo typically returns a deeplink or a QR code URL. We'll simulate a QR.
        response.setQrCodeUrl("https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=MOMO_MOCK_PAYMENT_" + transactionRef + "_AMOUNT_" + amount.intValue());
        response.setMessage("Quét mã QR để thanh toán bằng MoMo.");
        return response;
    }
}