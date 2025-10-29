package com.example.backendAPI.controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import com.example.backendAPI.domain.Payments;
import com.example.backendAPI.service.PaymentService;



@RestController
public class PaymentController {
    private final PaymentService paymentService;
    public PaymentController(PaymentService paymentService){
        this.paymentService=paymentService;
    }
    @GetMapping("/student/history/payment")
    public ResponseEntity<?> getHistoryPayment() {
        try {
            paymentService.getAllPaymentForStudent();
            return ResponseEntity.ok().body("lấy thành công lịch sử giao dich");
        } catch (Exception e) {
            return  ResponseEntity.badRequest().body("lỗi khi lấy danh sách");
        }
    }
    @PostMapping("/student/create/payment/course/{id}")
    public ResponseEntity<?> createPaymentByStuent(@RequestBody Payments payments,@PathVariable Integer id) {
      try {
          paymentService.createPayment(payments, id);
          return ResponseEntity.ok().body("tạo thanh toán thành công");
      } catch (Exception e) {
        return ResponseEntity.badRequest().body("lỗi khi tạo thanh toán");
      }
    }
   @PostMapping("/student/checkout")
    public ResponseEntity<?> checkout(@RequestBody Map<String, Object> payload) {
        try {
            // Lấy danh sách enrollmentIds từ body
            List<Integer> enrollmentIds = (List<Integer>) payload.get("enrollmentIds");

            // Lấy phương thức thanh toán
            String paymentMethod = (String) payload.get("paymentMethod");

            // Gọi service xử lý thanh toán
            var response = paymentService.processCheckout(enrollmentIds, paymentMethod);

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().body("Lỗi khi xử lý checkout: " + e.getMessage());
        }
    }
    }

    
    
}
