package com.example.backendAPI.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import com.example.backendAPI.domain.Payments;
import com.example.backendAPI.service.PaymentService;

import java.util.Map; // Import for using Map in @RequestBody

@RestController
public class PaymentController {
    private final PaymentService paymentService;

    public PaymentController(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    @GetMapping("/student/history/payment")
    public ResponseEntity<?> getHistoryPayment() {
        try {
            List<Payments> history = paymentService.getAllPaymentForStudent();
            return ResponseEntity.ok().body(history); // Return the actual history
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Lỗi khi lấy danh sách lịch sử giao dịch: " + e.getMessage());
        }
    }

    @PostMapping("/student/create/payment/course/{id}")
    public ResponseEntity<?> createPaymentByStuent(@RequestBody Payments payments, @PathVariable Integer id) {
        try {
            paymentService.createPayment(payments, id);
            return ResponseEntity.ok().body("Tạo thanh toán thành công cho đơn hàng " + id);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Lỗi khi tạo thanh toán cho đơn hàng " + id + ": " + e.getMessage());
        }
    }

    // NEW ENDPOINT FOR BULK PAYMENT WITHOUT DTO
    @PostMapping("/student/create/payments/all-pending")
    public ResponseEntity<?> createPaymentsForAllPending(@RequestBody Map<String, String> requestBody) {
        try {
            String paymentMethod = requestBody.get("paymentMethod");
            if (paymentMethod == null || paymentMethod.isEmpty()) {
                return ResponseEntity.badRequest().body("Phương thức thanh toán không được trống.");
            }
            paymentService.createPaymentsForPendingEnrollments(paymentMethod);
            return ResponseEntity.ok().body("Tất cả đơn hàng chờ thanh toán đã được xử lý thành công.");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Lỗi khi xử lý thanh toán hàng loạt: " + e.getMessage());
        }
    }
}