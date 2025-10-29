package com.example.backendAPI.controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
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
            return ResponseEntity.ok().body("Lấy thành công lịch sử giao dịch");
        } catch (RuntimeException e) { // Catch RuntimeException specifically
            return  ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage()); // Return the error message
        } catch (Exception e) {
            return  ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Lỗi hệ thống khi lấy lịch sử giao dịch.");
        }
    }
@PostMapping("/student/create/payment/course/{id}")
public ResponseEntity<Map<String, Object>> createPaymentByStudent(
            @RequestBody Map<String, Object> payload,
            @PathVariable Integer id) {
        try {
            paymentService.createPayment(payload, id);
            // Trả JSON chuẩn
            Map<String, Object> response = Map.of("message", "Tạo thanh toán thành công.");
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            Map<String, Object> error = Map.of("message", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
        } catch (Exception e) {
            Map<String, Object> error = Map.of("message", "Lỗi hệ thống khi tạo thanh toán.");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
        }
    }



    @GetMapping("/student/payment")
    public ResponseEntity<List<Payments>> getAllPaymentForStudent() {
        try {
            List<Payments> payments = paymentService.getAllPaymentForStudent();
            return ResponseEntity.ok().body(payments);
        } catch (Exception e) {
            return  ResponseEntity.badRequest().build();
        }
    }
        @GetMapping("admin/payment/payments/{userId}")
    public ResponseEntity<?> getPaymentsByUser(@PathVariable Integer userId) {
        try {
            List<Payments> payments = paymentService.getPaymentsByUserId(userId);
            return ResponseEntity.ok(payments);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().body("Không thể lấy danh sách thanh toán: " + e.getMessage());
        }
    }
    @GetMapping("/admin/payments")
    public ResponseEntity<List<Payments>> getAllPaymentForAdmin(){
        try {
            List<Payments> payments = paymentService.getAllPayment();
            return  ResponseEntity.ok().body(payments);
        } catch (Exception e) {
            return  ResponseEntity.badRequest().build();
        }
    }
}