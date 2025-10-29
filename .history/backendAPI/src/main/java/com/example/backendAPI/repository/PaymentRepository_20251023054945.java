package com.example.backendAPI.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.example.backendAPI.domain.Enrollments;
import com.example.backendAPI.domain.Payments;
import com.example.backendAPI.domain.Users;


@Repository
public interface PaymentRepository extends JpaRepository<Payments, Integer> {
    List<Payments> findByUser(Users user);
     boolean existsByEnrollment(Enrollments enrollment);
     List<Payments> findByUserOrderByPaymentDateDesc(Users user);
}
