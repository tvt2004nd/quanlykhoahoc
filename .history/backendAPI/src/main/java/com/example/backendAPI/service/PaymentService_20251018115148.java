package com.example.backendAPI.service;

import java.util.Date;
import java.util.List;
import java.util.Optional;

import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.backendAPI.domain.Enrollments;
import com.example.backendAPI.domain.Payments;
import com.example.backendAPI.domain.Users;
import com.example.backendAPI.repository.EnrollmentRepository;
import com.example.backendAPI.repository.PaymentRepository;
import com.example.backendAPI.repository.UserRepository;

@Service
public class PaymentService {
    private  final PaymentRepository paymentRepository;
    private final UserRepository userRepository;
    private final EnrollmentRepository enrollmentRepository;
    public PaymentService(PaymentRepository paymentRepository,UserRepository userRepository,EnrollmentRepository enrollmentRepository){
        this.paymentRepository=paymentRepository;
        this.enrollmentRepository=enrollmentRepository;
        this.userRepository=userRepository;
    }
    public Users getUserLogined(){
        Object principal = SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        String username;

        if (principal instanceof UserDetails) {
            username = ((UserDetails) principal).getUsername();
        } else {
            username = principal.toString();
        }

        Optional<Users> user = userRepository.findByEmail(username);
        if (user.isEmpty()) {
            throw new RuntimeException("Không tìm thấy teacher có email: " + username + " đang đăng nhập.");
        }
         return  user.get(); 
    }
    public List<Payments> getAllPaymentForStudent(){
     return paymentRepository.findByUser(getUserLogined());
    }
    @Transactional
    public void  createPayment(Payments payment , Integer enrollmentId){
        Optional<Enrollments> enrollmentOpt= enrollmentRepository.findById(enrollmentId);
        if(enrollmentOpt.isPresent()){
            payment.setEnrollment(enrollmentOpt.get());
            payment.setUser(getUserLogined());
            payment.setDate(new Date()); 
            enrollmentOpt.get().setStatus("COMPLETED");
            paymentRepository.save(payment);
            enrollmentRepository.save(enrollmentOpt.get());
        }
    }
}
