package com.example.backendAPI.service;

import org.springframework.stereotype.Service;

import com.example.backendAPI.repository.EnrollmentRepository;
import com.example.backendAPI.repository.UserRepository;

@Service
public class EnrollmentService {
    private final EnrollmentRepository enrollmentRepository;
    private final UserRepository userRepository;
    public EnrollmentService(EnrollmentRepository enrollmentRepository){
       this.enrollmentRepository=enrollmentRepository;
    }
    public void getEnrollmentForStudent(Integer studentId){


    }
}
