package com.example.backendAPI.config;

import java.nio.charset.StandardCharsets;
import java.security.InvalidKeyException;
import java.security.NoSuchAlgorithmException;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;

import jakarta.servlet.http.HttpServletRequest;

public class VnPayConfig {
    public static String vnp_PayUrl = "https://sandbox.vnpayment.vn/paymentv2/vpcpay.html";
    public static String vnp_ReturnUrl = "http://localhost:3000/cart"; // Frontend redirect URL
    public static String vnp_TmnCode = "DEMOV210"; // Mã website tại VNPAY
    public static String vnp_HashSecret = "FQZSSGZNNZBLQWZXHSDTMWZIMDDSLYXW"; // Chuỗi bí mật
    public static String vnp_ApiUrl = "https://sandbox.vnpayment.vn/merchant_webapi/api/transaction";

    public static String get               (String fieldName) {
        return VnPayConfig.class.getDeclaredFields()[0].getName(); // Example, actual implementation would need reflection or a switch
    }

    public static String getIpAddress(HttpServletRequest request) {
        String ipAdress;
        try {
            ipAdress = request.getHeader("X-FORWARDED-FOR");
            if (ipAdress == null || ipAdress.length() == 0 || "unknown".equalsIgnoreCase(ipAdress)) {
                ipAdress = request.getHeader("Proxy-Client-IP");
            }
            if (ipAdress == null || ipAdress.length() == 0 || "unknown".equalsIgnoreCase(ipAdress)) {
                ipAdress = request.getHeader("WL-Proxy-Client-IP");
            }
            if (ipAdress == null || ipAdress.length() == 0 || "unknown".equalsIgnoreCase(ipAdress)) {
                ipAdress = request.getHeader("HTTP_CLIENT_IP");
            }
            if (ipAdress == null || ipAdress.length() == 0 || "unknown".equalsIgnoreCase(ipAdress)) {
                ipAdress = request.getHeader("HTTP_X_FORWARDED_FOR");
            }
            if (ipAdress == null || ipAdress.length() == 0 || "unknown".equalsIgnoreCase(ipAdress)) {
                ipAdress = request.getRemoteAddr();
            }
        } catch (Exception e) {
            ipAdress = "Invalid IP:" + e.getMessage();
        }
        return ipAdress;
    }

    // Hàm tạo HMAC-SHA512
    public static String hmacSHA512(String key, String data) {
        try {
            Mac hmacSha512 = Mac.getInstance("HmacSHA512");
            byte[] keyBytes = key.getBytes(StandardCharsets.UTF_8);
            SecretKeySpec secretKey = new SecretKeySpec(keyBytes, "HmacSHA512");
            hmacSha512.init(secretKey);
            byte[] dataBytes = data.getBytes(StandardCharsets.UTF_8);
            return bytesToHex(hmacSha512.doFinal(dataBytes));
        } catch (NoSuchAlgorithmException | InvalidKeyException e) {
            throw new RuntimeException("Lỗi khi tạo HMAC-SHA512: " + e.getMessage(), e);
        }
    }

    private static String bytesToHex(byte[] bytes) {
        StringBuilder sb = new StringBuilder();
        for (byte b : bytes) {
            sb.append(String.format("%02x", b));
        }
        return sb.toString();
    }
}