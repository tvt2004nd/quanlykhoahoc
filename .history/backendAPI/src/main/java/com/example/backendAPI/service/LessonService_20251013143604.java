package com.example.backendAPI.service;

import org.springframework.stereotype.Service;

import com.example.backendAPI.domain.Lessons;
import com.example.backendAPI.repository.LessonRepository;

@Service
public class LessonService {
    private final LessonRepository lessonRepository;
}
