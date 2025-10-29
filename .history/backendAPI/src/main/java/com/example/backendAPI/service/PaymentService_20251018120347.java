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
        Users currentUser = getUserLogined(); // Hàm lấy user hiện tại
        BigDecimal totalAmount = BigDecimal.ZERO;
        String orderInfo = "Thanh toán khóa học";

        for (Integer enrollId : enrollmentIds) {
            Enrollments enrollment = enrollmentRepository.findById(enrollId)
                    .orElseThrow(() -> new RuntimeException("Enrollment not found: " + enrollId));

            // Kiểm tra xem có phải user hiện tại không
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
                    BigDecimal discountAmount = coursePrice.multiply(BigDecimal.valueOf(discount)).divide(BigDecimal.valueOf(100));
                    finalPrice = coursePrice.subtract(discountAmount);
                }
            }

            totalAmount = totalAmount.add(finalPrice);
        }

        String transactionRef = UUID.randomUUID().toString();
        PaymentResponse response = new PaymentResponse();

        // Xử lý theo loại thanh toán
        switch (paymentMethod.toLowerCase()) {
            case "vnpay":
                response = vnPayService.createPayment(totalAmount, orderInfo, transactionRef);
                break;
            case "momo":
                response = momoService.createPayment(totalAmount, orderInfo, transactionRef);
                break;
            case "zalopay":
                response.setQrCodeUrl("https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=ZALOPAY_MOCK_PAYMENT_" + transactionRef + "_AMOUNT_" + totalAmount.intValue());
                response.setMessage("Quét mã QR để thanh toán bằng ZaloPay.");
                break;
            case "bank_transfer":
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
                    BigDecimal price = BigDecimal.valueOf(course.getPrice());
                    Promotions promotion = course.getPromotion();
                    if (promotion != null) {
                        Date now = new Date();
                        if (now.after(promotion.getStart_date()) && now.before(promotion.getEnd_date())) {
                            int discount = promotion.getDiscount_value();
                            BigDecimal discountAmount = price.multiply(BigDecimal.valueOf(discount)).divide(BigDecimal.valueOf(100));
                            price = price.subtract(discountAmount);
                        }
                    }
                    payment.setAmount(price);
                    paymentRepository.save(payment);
                }
                response.setMessage("Đơn hàng đã được ghi nhận. Vui lòng chuyển khoản ngân hàng.");
                return response;
            default:
                throw new RuntimeException("Unsupported payment method: " + paymentMethod);
        }

        // Sau khi tạo QR hoặc redirect, cập nhật trạng thái enrollments
        for (Integer enrollId : enrollmentIds) {
            Enrollments enrollment = enrollmentRepository.findById(enrollId).get();
            enrollment.setStatus("PENDING_GATEWAY_PAYMENT");
            enrollmentRepository.save(enrollment);
        }

        return response;
    }

    // Mock hàm lấy user đăng nhập
    private Users getUserLogined() {
        // Tùy thuộc vào SecurityContextHolder hoặc session
        return new Users(); // Mock tạm
    }

    // Inner class trả về kết quả thanh toán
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