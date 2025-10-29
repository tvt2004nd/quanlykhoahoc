package com.example.backendAPI.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.RestController;

import com.example.backendAPI.service.PaymentService;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

import com.example.backendAPI.domain.Payments;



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
    @
    
    
}
