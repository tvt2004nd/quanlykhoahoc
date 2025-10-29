package com.example.backendAPI.exception;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@ControllerAdvice
public class GlobalExceptionHandler {

    private static final Logger logger = LoggerFactory.getLogger(GlobalExceptionHandler.class);

    // Xử lý exception khi đăng ký khóa học đã tồn tại (Specific)
    @ExceptionHandler(EnrollmentAlreadyExistsException.class)
    public ResponseEntity<?> handleEnrollmentExists(EnrollmentAlreadyExistsException ex) {
        logger.warn("EnrollmentAlreadyExistsException caught: {}", ex.getMessage());
        // Không cần in stack trace ở đây vì đây là một business exception mong muốn
        return ResponseEntity
                .status(HttpStatus.CONFLICT) // 409 Conflict
                .body(new ErrorResponse("ENROLLMENT_EXISTS", ex.getMessage()));
    }

    // Xử lý các RuntimeException chung khác (General)
    @ExceptionHandler(RuntimeException.class)
    public ResponseEntity<?> handleRuntimeException(RuntimeException ex) {
        logger.error("RuntimeException caught (will return 400 Bad Request): {}", ex.getMessage(), ex); // Log stack trace
        return ResponseEntity
                .status(HttpStatus.BAD_REQUEST) // 400 Bad Request
                .body(new ErrorResponse("BAD_REQUEST", ex.getMessage())); // Code đổi thành BAD_REQUEST
    }

    // Thêm một handler cho các Exception tổng quát nhất (nếu có lỗi khác không phải RuntimeException)
    @ExceptionHandler(Exception.class)
    public ResponseEntity<?> handleGenericException(Exception ex) {
        logger.error("Generic Exception caught (will return 500 Internal Server Error): {}", ex.getMessage(), ex); // Log stack trace
        return ResponseEntity
                .status(HttpStatus.INTERNAL_SERVER_ERROR) // 500 Internal Server Error
                .body(new ErrorResponse("INTERNAL_SERVER_ERROR", "An unexpected error occurred: " + ex.getMessage()));
    }
}