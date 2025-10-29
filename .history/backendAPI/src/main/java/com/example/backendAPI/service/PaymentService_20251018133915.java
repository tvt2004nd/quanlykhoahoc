package com.example.backendAPI.service;

import java.io.UnsupportedEncodingException;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Calendar;
import java.util.Collections;
import java.util.Date;
import java.util.HashMap;
import java.util.Iterator;
import java.util.List;
import java.util.Map;
import java.util.TimeZone;

import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.backendAPI.config.VnPayConfig;
import com.example.backendAPI.domain.Enrollments;
import com.example.backendAPI.domain.Payments;
import com.example.backendAPI.domain.Users;
import com.example.backendAPI.repository.CourseRepository;
import com.example.backendAPI.repository.EnrollmentRepository;
import com.example.backendAPI.repository.PaymentRepository;
import com.example.backendAPI.repository.UserRepository;

import jakarta.servlet.http.HttpServletRequest;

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

    public String createVnPayPaymentUrl(int amount, String orderInfo, Integer enrollmentId, HttpServletRequest request) throws UnsupportedEncodingException {
        Users currentUser = getUserLogined();

        String vnp_Version = "2.1.0";
        String vnp_Command = "pay";
        String vnp_TmnCode = VnPayConfig.vnp_TmnCode;
        String vnp_IpAddr = VnPayConfig.getIpAddress(request);
        String vnp_TxnRef = String.valueOf(enrollmentId + "_" + System.currentTimeMillis());
        String vnp_OrderInfo = orderInfo + " - User: " + currentUser.getEmail() + " - EnrollmentID: " + enrollmentId;
        String vnp_ReturnUrl = VnPayConfig.vnp_ReturnUrl;
        String vnp_Locale = "vn";
        String vnp_CurrCode = "VND";
        String vnp_OrderType = "other";

        long vnp_Amount = amount * 100L;

        Map<String, String> vnp_Params = new HashMap<>();
        vnp_Params.put("vnp_Version", vnp_Version);
        vnp_Params.put("vnp_Command", vnp_Command);
        vnp_Params.put("vnp_TmnCode", vnp_TmnCode);
        vnp_Params.put("vnp_Amount", String.valueOf(vnp_Amount));
        vnp_Params.put("vnp_CurrCode", vnp_CurrCode);
        vnp_Params.put("vnp_TxnRef", vnp_TxnRef);
        vnp_Params.put("vnp_OrderInfo", vnp_OrderInfo);
        vnp_Params.put("vnp_OrderType", vnp_OrderType);
        vnp_Params.put("vnp_Locale", vnp_Locale);
        vnp_Params.put("vnp_ReturnUrl", vnp_ReturnUrl);
        vnp_Params.put("vnp_IpAddr", vnp_IpAddr);

        // Sử dụng múi giờ UTC hoặc "Asia/Ho_Chi_Minh" (GMT+7) cho tính nhất quán
        // Tùy theo yêu cầu của VNPAY hoặc cấu hình server của bạn.
        // Ví dụ này sử dụng UTC.
        Calendar cld = Calendar.getInstance(TimeZone.getTimeZone("UTC")); // Hoặc "Asia/Ho_Chi_Minh"
        SimpleDateFormat formatter = new SimpleDateFormat("yyyyMMddHHmmss");
        formatter.setTimeZone(TimeZone.getTimeZone("UTC")); // Phải khớp với Calendar

        String vnp_CreateDate = formatter.format(cld.getTime());
        vnp_Params.put("vnp_CreateDate", vnp_CreateDate);

        // Thêm thời gian hết hạn (ví dụ: 30 phút sau)
        cld.add(Calendar.MINUTE, 30); // Tăng thời gian chờ lên 30 phút
        String vnp_ExpireDate = formatter.format(cld.getTime());
        vnp_Params.put("vnp_ExpireDate", vnp_ExpireDate);

        
        List fieldNames = new ArrayList(vnp_Params.keySet());
        Collections.sort(fieldNames);
        StringBuilder hashData = new StringBuilder();
        StringBuilder query = new StringBuilder();
        Iterator itr = fieldNames.iterator();
        while (itr.hasNext()) {
            String fieldName = (String) itr.next();
            String fieldValue = (String) vnp_Params.get(fieldName);
            if ((fieldValue != null) && (fieldValue.length() > 0)) {
                hashData.append(fieldName);
                hashData.append('=');
                hashData.append(URLEncoder.encode(fieldValue, StandardCharsets.US_ASCII.toString()));
                query.append(URLEncoder.encode(fieldName, StandardCharsets.US_ASCII.toString()));
                query.append('=');
                query.append(URLEncoder.encode(fieldValue, StandardCharsets.US_ASCII.toString()));
                if (itr.hasNext()) {
                    query.append('&');
                    hashData.append('&');
                }
            }
        }
        String queryUrl = query.toString();
        String vnp_SecureHash = VnPayConfig.hmacSHA512(VnPayConfig.vnp_HashSecret, hashData.toString());
        queryUrl += "&vnp_SecureHash=" + vnp_SecureHash;

        // --- Bắt đầu phần Logging quan trọng ---
        System.out.println("--- VNPAY Payment Request Log ---");
        System.out.println("VNPAY Raw Query String: " + query.toString());
        System.out.println("VNPAY Hash Data String: " + hashData.toString());
        System.out.println("VNPAY Secure Hash Calculated: " + vnp_SecureHash);
        System.out.println("VNPAY Final Query String (with hash): " + queryUrl);
        System.out.println("VNPAY vnp_CreateDate: " + vnp_Params.get("vnp_CreateDate"));
        System.out.println("VNPAY vnp_ExpireDate: " + vnp_Params.get("vnp_ExpireDate"));
        System.out.println("---------------------------------");
        // --- Kết thúc phần Logging quan trọng ---

        String paymentUrl = VnPayConfig.vnp_PayUrl + "?" + queryUrl;

        return paymentUrl;
    }

    @Transactional
    public Map<String, Object> processVnPayReturn(HttpServletRequest request) throws UnsupportedEncodingException {
        Map<String, String> vnp_Params = new HashMap<>();
        for (String paramName : request.getParameterMap().keySet()) {
            vnp_Params.put(paramName, request.getParameterMap().get(paramName)[0]);
        }

        String vnp_SecureHash = vnp_Params.get("vnp_SecureHash");
        if (vnp_Params.containsKey("vnp_SecureHash")) {
            vnp_Params.remove("vnp_SecureHash");
        }

        List<String> fieldNames = new ArrayList<>(vnp_Params.keySet());
        Collections.sort(fieldNames);
        StringBuilder hashData = new StringBuilder();
        for (String fieldName : fieldNames) {
            String fieldValue = vnp_Params.get(fieldName);
            if (fieldValue != null && fieldValue.length() > 0) {
                hashData.append(fieldName);
                hashData.append('=');
                hashData.append(URLEncoder.encode(fieldValue, StandardCharsets.US_ASCII.toString()));
                if (fieldNames.indexOf(fieldName) < fieldNames.size() - 1) {
                    hashData.append('&');
                }
            }
        }
        String mySecureHash = VnPayConfig.hmacSHA512(VnPayConfig.vnp_HashSecret, hashData.toString());

        Map<String, Object> result = new HashMap<>();

        if (mySecureHash.equals(vnp_SecureHash)) {
            String vnp_ResponseCode = vnp_Params.get("vnp_ResponseCode");
            String vnp_TransactionStatus = vnp_Params.get("vnp_TransactionStatus");
            String vnp_TxnRef = vnp_Params.get("vnp_TxnRef");

            if (vnp_TxnRef == null || vnp_TxnRef.isEmpty()) {
                result.put("success", false);
                result.put("message", "Mã giao dịch (vnp_TxnRef) không hợp lệ.");
                return result;
            }

            Integer enrollmentId = null;
            try {
                 enrollmentId = Integer.parseInt(vnp_TxnRef.split("_")[0]);
            } catch (NumberFormatException e) {
                 result.put("success", false);
                 result.put("message", "Không thể phân tích enrollmentId từ mã giao dịch: " + vnp_TxnRef);
                 return result;
            }


            Enrollments enrollment = enrollmentRepository.findById(enrollmentId)
                .orElse(null);

            if (enrollment == null) {
                result.put("success", false);
                result.put("message", "Không tìm thấy Enrollment với ID: " + enrollmentId);
                return result;
            }

            if ("00".equals(vnp_ResponseCode) && "00".equals(vnp_TransactionStatus)) {
                if (!"COMPLETED".equalsIgnoreCase(enrollment.getStatus())) {
                    Payments payment = new Payments();
                    payment.setEnrollment(enrollment);
                    payment.setUser(enrollment.getUser());
                    payment.setDate(new Date());

                    String amountStr = vnp_Params.get("vnp_Amount");
                    if (amountStr != null) {
                        try {
                            payment.setAmount(Long.parseLong(amountStr) / 100);
                        } catch (NumberFormatException e) {
                            System.err.println("Lỗi chuyển đổi số tiền từ VNPay: " + amountStr);
                            payment.setAmount(0L);
                        }
                    } else {
                        payment.setAmount(0L);
                    }

                    payment.setMethod("VNPay");
                    paymentRepository.save(payment);

                    enrollment.setStatus("COMPLETED");
                    enrollmentRepository.save(enrollment);

                    result.put("success", true);
                    result.put("message", "Thanh toán thành công!");
                } else {
                    result.put("success", true);
                    result.put("message", "Giao dịch đã được thanh toán trước đó.");
                }
            } else {
                result.put("success", false);
                result.put("message", "Giao dịch thất bại. Mã lỗi: " + vnp_ResponseCode + ", Trạng thái: " + vnp_TransactionStatus);
            }
        } else {
            result.put("success", false);
            result.put("message", "Chữ ký điện tử không hợp lệ. Giao dịch có thể đã bị giả mạo.");
        }
        return result;
    }
}