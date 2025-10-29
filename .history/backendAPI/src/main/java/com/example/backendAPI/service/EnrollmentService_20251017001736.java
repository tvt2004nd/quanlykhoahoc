package com.example.backendAPI.service;

import org.springframework.stereotype.Service;

import com.example.backendAPI.repository.EnrollmentRepository;

@Service
public class EnrollmentService {
    private final EnrollmentRepository enrollmentRepository;
    public EnrollmentService(EnrollmentRepository enrollmentRepository){
       this.enrollmentRepository=enrollmentRepository;
    }
}
