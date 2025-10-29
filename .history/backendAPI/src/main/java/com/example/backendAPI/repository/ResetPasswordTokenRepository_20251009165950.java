package com.example.backendAPI.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.backendAPI.domain.ResetPasswordToken;

import java.util.Optional;

public interface ResetPasswordTokenRepository extends JpaRepository<ResetPasswordToken, Long> {
    Optional<ResetPasswordToken> findByToken(String token);
}
