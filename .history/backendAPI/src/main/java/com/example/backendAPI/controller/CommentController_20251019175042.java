package com.example.backendAPI.controller;

import org.springframework.web.bind.annotation.RestController;

import com.example.backendAPI.service.CommentService;

@RestController
public class CommentController {
    private final CommentService commentService;
    public CommentController(CommentService commentService){
        this.commentService=commentService;
    }
    
}
