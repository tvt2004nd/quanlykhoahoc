package com.example.backendAPI.service;

import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Service;

import com.example.backendAPI.domain.Enrollments;
import com.example.backendAPI.domain.Users;
import com.example.backendAPI.repository.EnrollmentRepository;
import com.example.backendAPI.repository.UserRepository;

@Service
public class EnrollmentService {
    private final EnrollmentRepository enrollmentRepository;
    private final UserRepository userRepository;
    public EnrollmentService(EnrollmentRepository enrollmentRepository, UserRepository userRepository){
       this.enrollmentRepository=enrollmentRepository;
       this.userRepository=userRepository;
    }
    public List<Enrollments> getEnrollmentForStudent(Integer studentId){
       Optional<Users> user = userRepository.findById(studentId);
        if(user.isPresent()){
           return enrollmentRepository.findByUser(user.get());
        }
        else{
            throw  new  RuntimeException("khong tim thay user");
        }
    }
    public void createEnrollment(Enrollments enrollment, Integer courseId,Integer userId){
        

    }
}
