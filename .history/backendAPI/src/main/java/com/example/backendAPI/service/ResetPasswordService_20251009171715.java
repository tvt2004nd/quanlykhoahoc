package com.example.backendAPI.service;

import com.example.backendAPI.repository.ResetPasswordTokenRepository;
import com.example.backendAPI.domain.ResetPasswordToken;
import com.example.backendAPI.domain.Users;



import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.SimpleMailMessage;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.Optional;
import java.util.UUID;

import com.example.backendAPI.repository.UserRepository;

@Service
public class ResetPasswordService {

    @Autowired
    private ResetPasswordTokenRepository tokenRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private JavaMailSender mailSender;

    @Autowired
    private PasswordEncoder passwordEncoder;

    public void sendResetEmail(String email) {
        Users user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found with email: " + email));

        // Tạo token mới
        String token = UUID.randomUUID().toString();
        LocalDateTime expiry = LocalDateTime.now().plusMinutes(15);

        ResetPasswordToken resetToken = new ResetPasswordToken(token, expiry, user);
        tokenRepository.save(resetToken);

        // Gửi email
        String resetUrl = "http://localhost:8080/api/auth/reset-password?token=" + token;
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(user.getEmail());
        message.setSubject("Reset your password");
        message.setText("Click here to reset your password: " + resetUrl + "\nThis link will expire in 15 minutes.");
        mailSender.send(message);
    }

    public boolean resetPassword(String token, String newPassword) {
        Optional<ResetPasswordToken> optionalToken = tokenRepository.findByToken(token);

        if (optionalToken.isEmpty()) {
            throw new RuntimeException("Invalid token");
        }

        ResetPasswordToken resetToken = optionalToken.get();

        if (resetToken.isUsed() || resetToken.getExpiry().isBefore(LocalDateTime.now())) {
            throw new RuntimeException("Token expired or already used");
        }

        Users user = resetToken.getUser();
        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);

        resetToken.setUsed(true);
        tokenRepository.save(resetToken);
        return true;
    }
}
