// Nếu bạn dùng Lombok (phổ biến trong Spring Boot)
package com.example.backendAPI.exception;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
public class ErrorResponse {
    private String code;
    private String message;
}

/*
// Hoặc nếu không dùng Lombok, viết thủ công thế này:
package com.example.backendAPI.exception;

public class ErrorResponse {
    private String code;
    private String message;

    public ErrorResponse(String code, String message) {
        this.code = code;
        this.message = message;
    }

    public String getCode() {
        return code;
    }

    public String getMessage() {
        return message;
    }
}
*/