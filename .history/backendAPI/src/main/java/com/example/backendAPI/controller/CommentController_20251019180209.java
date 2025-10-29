package com.example.backendAPI.controller;

import org.eclipse.angus.mail.iap.Response;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.RestController;

import com.example.backendAPI.domain.Comments;
import com.example.backendAPI.service.CommentService;

import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;


@RestController
public class CommentController {
    private final CommentService commentService;
    public CommentController(CommentService commentService){
        this.commentService=commentService;
    }
    @PostMapping("/general/create/comment")
    public ResponseEntity<?> createComment(@RequestBody Comments comment , @PathVariable Integer courseId) {
        
        
        return entity;
    }
    
}
