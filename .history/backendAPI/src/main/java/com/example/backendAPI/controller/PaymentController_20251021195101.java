package com.example.backendAPI.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import com.example.backendAPI.domain.Enrollments;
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
public ResponseEntity<?> createPaymentByStudent(
        @RequestBody Map<String, Object> payload,
        @PathVariable Integer id) {
    try {
        // Lấy amount và method từ map
        double amount = Double.parseDouble(payload.get("amount").toString());
        String method = payload.get("method").toString();

        // Tạo Payment mới
        Payments payment = new Payments();
        payment.setAmount(amount);
        payment.setMethod(method);
        payment.setDate(new Date());
        payment.setUser(getUserLogined());

        // Lấy Enrollment
        Enrollments enrollment = enrollmentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Enrollment not found with ID: " + id));
        payment.setEnrollment(enrollment);
        enrollment.setStatus("COMPLETED");

        paymentRepository.save(payment);
        enrollmentRepository.save(enrollment);

        return ResponseEntity.ok("Tạo thanh toán thành công.");
    } catch (RuntimeException e) {
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
    } catch (Exception e) {
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Lỗi hệ thống khi tạo thanh toán.");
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
    
}