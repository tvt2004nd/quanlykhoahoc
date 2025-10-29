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
    @PostMapping("/general/create/comment/course/{courseId}")
    public ResponseEntity<?> createComment(@RequestBody Comments comment , @PathVariable Integer courseId) {
        try {
            commentService.createComment(comment, courseId);
            return ResponseEntity.ok().body("tạo comment thành công");
        } catch (Exception e) {
            return  ResponseEntity.badRequest().body("tạo comment thất bại");
        }
        
    }
    @PostMapping("/general/reply/comment/{commentId}")
    public ResponseEntity<?> replyComment(@RequestBody Comments comment ,@PathVariable Integer commentId) {
        try {
            commentService.replyComment(comment, commentId);
            return  ResponseEntity.ok().body("rep comment thành công");
            
        } catch (Exception e) {
            return  ResponseEntity.badRequest().body("rep thất bại");
        }
        
    }
    
    
}
