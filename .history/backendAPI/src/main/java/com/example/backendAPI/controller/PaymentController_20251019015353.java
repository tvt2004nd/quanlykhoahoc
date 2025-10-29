package com.example.backendAPI.controller;

import java.util.List;

import org.eclipse.angus.mail.iap.Response;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import com.example.backendAPI.domain.Payments;
import com.example.backendAPI.service.PaymentService;

import org.springframework.web.bind.annotation.RequestParam;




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
    public ResponseEntity<?> createPaymentByStuent(@RequestBody Payments payments,@PathVariable Integer id) {
      try {
          paymentService.createPayment(payments, id);
          return ResponseEntity.ok().body("Tạo thanh toán thành công.");
      } catch (RuntimeException e) { // Catch RuntimeException specifically
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage()); // Return the error message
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