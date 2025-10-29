package com.example.backendAPI.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.example.backendAPI.service.LessonService;


@RestController
public class LessonController {
    private final LessonService lessonService;
    public LessonController(LessonService lessonService){
        this.lessonService=lessonService;
    }
    @GetMapping("/teacher/lesson/{}")
    public String getMethodName(@RequestParam String param) {
        return new String();
    }
    
}
