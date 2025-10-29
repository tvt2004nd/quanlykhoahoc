package com.example.backendAPI.controller;

import java.io.UnsupportedEncodingException;
import java.util.HashMap;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.example.backendAPI.domain.Payments;
import com.example.backendAPI.service.PaymentService;

import jakarta.servlet.http.HttpServletRequest;


@RestController
public class PaymentController {
    private final PaymentService paymentService;
    public PaymentController(PaymentService paymentService){
        this.paymentService=paymentService;
    }
    @GetMapping("/student/history/payment")
    public ResponseEntity<?> getHistoryPayment() {
        try {
            // Lấy danh sách thanh toán và trả về
            return ResponseEntity.ok().body(paymentService.getAllPaymentForStudent());
        } catch (Exception e) {
            return  ResponseEntity.badRequest().body("Lỗi khi lấy danh sách lịch sử giao dịch: " + e.getMessage());
        }
    }
    @PostMapping("/student/create/payment/course/{id}")
    public ResponseEntity<?> createPaymentByStuent(@RequestBody Payments payments,@PathVariable Integer id) {
      try {
          paymentService.createPayment(payments, id);
          return ResponseEntity.ok().body("Tạo thanh toán thành công");
      } catch (Exception e) {
        return ResponseEntity.badRequest().body("Lỗi khi tạo thanh toán: " + e.getMessage());
      }
    }

    // Endpoint mới để tạo URL thanh toán VNPay
    @PostMapping("/student/create-vnpay-url")
    public ResponseEntity<?> createVnPayPayment(@RequestParam int amount,
                                                @RequestParam String orderInfo,
                                                @RequestParam Integer enrollmentId,
                                                HttpServletRequest request) {
        try {
            String paymentUrl = paymentService.createVnPayPaymentUrl(amount, orderInfo, enrollmentId, request);
            Map<String, String> response = new HashMap<>();
            response.put("paymentUrl", paymentUrl);
            return ResponseEntity.ok(response);
        } catch (UnsupportedEncodingException e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                                 .body("Lỗi khi tạo URL thanh toán: " + e.getMessage());
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                                 .body(e.getMessage());
        }
    }

    // Endpoint mới để xử lý kết quả trả về từ VNPay
    @GetMapping("/student/vnpay-return")
    public ResponseEntity<Map<String, Object>> handleVnPayReturn(HttpServletRequest request) {
        try {
            Map<String, Object> response = paymentService.processVnPayReturn(request);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("message", "Lỗi xử lý kết quả VNPay: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);
        }
    }
}