package com.example.backendAPI.service;

import java.math.BigDecimal;
import java.util.Date;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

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

    private final VnPayService vnPayService;
    private final MomoService momoService;

    public PaymentService(PaymentRepository paymentRepository, UserRepository userRepository,
                          EnrollmentRepository enrollmentRepository, CourseRepository courseRepository,
                          VnPayService vnPayService, MomoService momoService) {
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

    // --- Xử lý checkout nhiều khóa học ---
    @Transactional
    public PaymentResponse processCheckout(List<Integer> enrollmentIds, String paymentMethod) {
        Users currentUser = getUserLogined();
        BigDecimal totalAmount = BigDecimal.ZERO;
        String orderInfo = "Thanh toán khóa học";

        for (Integer enrollId : enrollmentIds) {
            Enrollments enrollment = enrollmentRepository.findById(enrollId)
                    .orElseThrow(() -> new RuntimeException("Enrollment không tồn tại: " + enrollId));

            // kiểm tra enrollment thuộc về user hiện tại
            if (enrollment.getUser().getId() != currentUser.getId()) {
                throw new RuntimeException("Enrollment không thuộc về user hiện tại: " + enrollId);
            }

            if (!"PENDING".equalsIgnoreCase(enrollment.getStatus())) {
                throw new RuntimeException("Enrollment " + enrollId + " không ở trạng thái PENDING.");
            }

            Courses course = enrollment.getCourse();
            if (course == null) {
                throw new RuntimeException("Khóa học không tồn tại cho enrollment: " + enrollId);
            }

            BigDecimal coursePrice = BigDecimal.valueOf(course.getPrice());
            BigDecimal finalPrice = coursePrice;

            Promotions promotion = course.getPromotion();
            if (promotion != null) {
                Date now = new Date();
                if (now.after(promotion.getStart_date()) && now.before(promotion.getEnd_date())) {
                    int discount = promotion.getDiscount_value();
                    BigDecimal discountAmount = coursePrice
                            .multiply(BigDecimal.valueOf(discount))
                            .divide(BigDecimal.valueOf(100));
                    finalPrice = coursePrice.subtract(discountAmount);
                }
            }

            totalAmount = totalAmount.add(finalPrice);
        }

        String transactionRef = UUID.randomUUID().toString();
        PaymentResponse response = new PaymentResponse();

        switch (paymentMethod.toLowerCase()) {
            case "vnpay":
                response = vnPayService.createPayment(totalAmount, orderInfo, transactionRef);
                break;
            case "momo":
                response = momoService.createPayment(totalAmount, orderInfo, transactionRef);
                break;
            case "zalopay":
                response.setQrCodeUrl("https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=ZALOPAY_MOCK_PAYMENT_" 
                        + transactionRef + "_AMOUNT_" + totalAmount.intValue());
                response.setMessage("Quét mã QR để thanh toán bằng ZaloPay.");
                break;
            case "bank_transfer":
                // Hoàn tất đơn hàng trực tiếp
                for (Integer enrollId : enrollmentIds) {
                    Enrollments enrollment = enrollmentRepository.findById(enrollId).get();
                    enrollment.setStatus("COMPLETED");
                    enrollmentRepository.save(enrollment);

                    Payments payment = new Payments();
                    payment.setEnrollment(enrollment);
                    payment.setUser(currentUser);
                    payment.setDate(new Date());
                    payment.setMethod(paymentMethod);

                    Courses course = enrollment.getCourse();
                    BigDecimal itemPrice = BigDecimal.valueOf(course.getPrice());

                    Promotions promotion = course.getPromotion();
                    if (promotion != null) {
                        Date now = new Date();
                        if (now.after(promotion.getStart_date()) && now.before(promotion.getEnd_date())) {
                            int discount = promotion.getDiscount_value();
                            BigDecimal discountAmount = itemPrice
                                    .multiply(BigDecimal.valueOf(discount))
                                    .divide(BigDecimal.valueOf(100));
                            itemPrice = itemPrice.subtract(discountAmount);
                        }
                    }

                    payment.setAmount(itemPrice);
                    paymentRepository.save(payment);
                }
                response.setMessage("Đơn hàng đã được ghi nhận. Vui lòng chuyển khoản ngân hàng.");
                return response;
            default:
                throw new RuntimeException("Unsupported payment method: " + paymentMethod);
        }

        // Nếu có cổng thanh toán, chuyển trạng thái sang 'PENDING_GATEWAY_PAYMENT'
        for (Integer enrollId : enrollmentIds) {
            Enrollments enrollment = enrollmentRepository.findById(enrollId).get();
            enrollment.setStatus("PENDING_GATEWAY_PAYMENT");
            enrollmentRepository.save(enrollment);
        }

        return response;
    }

    // Inner class phản hồi thanh toán
    public static class PaymentResponse {
        private String paymentUrl;
        private String qrCodeUrl;
        private String message;

        public String getPaymentUrl() { return paymentUrl; }
        public void setPaymentUrl(String paymentUrl) { this.paymentUrl = paymentUrl; }
        public String getQrCodeUrl() { return qrCodeUrl; }
        public void setQrCodeUrl(String qrCodeUrl) { this.qrCodeUrl = qrCodeUrl; }
        public String getMessage() { return message; }
        public void setMessage(String message) { this.message = message; }
    }
}

// --- Mock VNPay Service ---
@Service
class VnPayService {
    public PaymentService.PaymentResponse createPayment(BigDecimal amount, String orderInfo, String transactionRef) {
        PaymentService.PaymentResponse response = new PaymentService.PaymentResponse();
        response.setQrCodeUrl("https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=VNPAY_MOCK_PAYMENT_" 
                + transactionRef + "_AMOUNT_" + amount.intValue());
        response.setMessage("Quét mã QR để thanh toán bằng VNPAY.");
        return response;
    }
}

// --- Mock MoMo Service ---
@Service
class MomoService {
    public PaymentService.PaymentResponse createPayment(BigDecimal amount, String orderInfo, String transactionRef) {
        PaymentService.PaymentResponse response = new PaymentService.PaymentResponse();
        response.setQrCodeUrl("https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=MOMO_MOCK_PAYMENT_" 
                + transactionRef + "_AMOUNT_" + amount.intValue());
        response.setMessage("Quét mã QR để thanh toán bằng MoMo.");
        return response;
    }
}
