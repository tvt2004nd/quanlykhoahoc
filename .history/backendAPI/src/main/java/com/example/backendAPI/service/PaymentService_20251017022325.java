package com.example.backendAPI.service;

import org.springframework.stereotype.Service;

import com.example.backendAPI.domain.Users;
import com.example.backendAPI.repository.PaymentRepository;

@Service
public class PaymentService {
    private  final PaymentRepository paymentRepository;
    public PaymentService(PaymentRepository paymentRepository){
        this.paymentRepository=paymentRepository;
    }
    public Users getUserLogined(){
        
    }
}
