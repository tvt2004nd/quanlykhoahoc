package com.example.backendAPI.config;

import java.text.SimpleDateFormat;
import java.util.TimeZone;

import org.springframework.context.annotation.Bean; // For LocalDate if you ever decide to use it
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Primary;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.SerializationFeature;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;

@Configuration
public class JacksonConfig {

    @Bean
    @Primary // Ensures this ObjectMapper is used primarily
    public ObjectMapper objectMapper() {
        ObjectMapper objectMapper = new ObjectMapper();
        // Disable writing dates as timestamps (milliseconds since epoch)
        objectMapper.disable(SerializationFeature.WRITE_DATES_AS_TIMESTAMPS);

        SimpleDateFormat dateFormat = new SimpleDateFormat("yyyy-MM-dd");
        dateFormat.setTimeZone(TimeZone.getTimeZone("UTC")); // Important: Treat dates as UTC to avoid local timezone shifts during serialization
        objectMapper.setDateFormat(dateFormat);

        // Register JavaTimeModule if you ever use Java 8 Date/Time API (LocalDate, LocalDateTime)
        objectMapper.registerModule(new JavaTimeModule());

        return objectMapper;
    }
}