package com.example.backendAPI.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.example.backendAPI.domain.Payments;

@Repository
public interface PaymentRepository extends JpaRepository<Payments, Integer> {
    List<Payments>
}
