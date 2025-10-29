package com.example.backendAPI.controller;

import java.util.List;

// import org.eclipse.angus.mail.iap.Response; // Không dùng, có thể xóa
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.RestController;

import com.example.backendAPI.domain.Comments;
import com.example.backendAPI.service.CommentService;

import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.GetMapping;
// import org.springframework.web.bind.annotation.RequestParam; // Không dùng, có thể xóa


@RestController
public class CommentController {
    private final CommentService commentService;
    public CommentController(CommentService commentService){
        this.commentService=commentService;
    }

    @PostMapping("/general/create/comment/course/{courseId}")
    public ResponseEntity<String> createComment(@RequestBody Comments comment , @PathVariable Integer courseId) {
        try {
            commentService.createComment(comment, courseId);
            return ResponseEntity.ok().body("tạo comment thành công");
        } catch (Exception e) {
            return  ResponseEntity.badRequest().body("tạo comment thất bại: " + e.getMessage()); // Trả về thông báo lỗi chi tiết
        }

    }
    @PostMapping("/general/reply/comment/{commentId}")
    public ResponseEntity<String> replyComment(@RequestBody Comments comment ,@PathVariable Integer commentId) {
        try {
            commentService.replyComment(comment, commentId);
            return  ResponseEntity.ok().body("rep comment thành công");

        } catch (Exception e) {
            return  ResponseEntity.badRequest().body("rep thất bại: " + e.getMessage()); // Trả về thông báo lỗi chi tiết
        }

    }
    @GetMapping("/general/comment/course/{courseId}")
    public ResponseEntity<List<Comments>> getAllCommentForCourse(@PathVariable Integer courseId) {
       try {
            List<Comments> comments = commentService.getCommentForCourse(courseId);
            return  ResponseEntity.ok().body(comments);
       }
       catch (Exception e) {
            return ResponseEntity.badRequest().build();
       }


    }
}