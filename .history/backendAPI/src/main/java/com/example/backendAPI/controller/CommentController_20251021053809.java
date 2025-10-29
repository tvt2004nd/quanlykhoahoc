package com.example.backendAPI.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.RestController;

import com.example.backendAPI.domain.Comments;
import com.example.backendAPI.service.CommentService;

import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;


@RestController
public class CommentController {
    private final CommentService commentService;
    public CommentController(CommentService commentService){
        this.commentService=commentService;
    }

    @PostMapping(value="/general/create/comment/course/{courseId}",consumes = {"application/json;charset=UTF-8", "application/json"})
    public ResponseEntity<String> createComment(@RequestBody Comments comment , @PathVariable Integer courseId) {
        try {
            commentService.createComment(comment, courseId);
            return ResponseEntity.ok().body("Tạo bình luận thành công!");
        } catch (Exception e) {
            return  ResponseEntity.badRequest().body("Tạo bình luận thất bại: " + e.getMessage());
        }

    }
    @PostMapping("/general/reply/comment/{commentId}")
    public ResponseEntity<String> replyComment(@RequestBody Comments comment ,@PathVariable Integer commentId) {
        try {
            commentService.replyComment(comment, commentId);
            return  ResponseEntity.ok().body("Trả lời bình luận thành công!");

        } catch (Exception e) {
            return  ResponseEntity.badRequest().body("Trả lời bình luận thất bại: " + e.getMessage());
        }

    }
    @GetMapping("/general/comment/course/{courseId}")
    public ResponseEntity<List<Comments>> getAllCommentForCourse(@PathVariable Integer courseId) {
       try {
            List<Comments> comments = commentService.getCommentsForCourse(courseId); // Updated method name
            return  ResponseEntity.ok().body(comments);
       }
       catch (Exception e) {
           // Trong trường hợp này, bạn nên trả về một danh sách rỗng hoặc lỗi cụ thể hơn
           // ResponseEntity.badRequest().build() sẽ trả về 400 mà không có body
           // Trả về 200 OK với danh sách rỗng nếu không tìm thấy, hoặc 500 nếu có lỗi server
            System.err.println("Lỗi khi lấy bình luận cho khóa học ID " + courseId + ": " + e.getMessage());
            return ResponseEntity.internalServerError().build(); // Hoặc ResponseEntity.ok(Collections.emptyList());
       }
    }


    @PutMapping("/general/edit/comment/{commentId}")
    public ResponseEntity<String> editComment(
            @PathVariable Integer commentId,
            @RequestParam String content,
            @RequestParam(required = false) Integer rating) {
        try {
            commentService.updateComment(commentId, content, rating);
            return ResponseEntity.ok("Chỉnh sửa bình luận thành công!");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Chỉnh sửa bình luận thất bại: " + e.getMessage());
        }
    }
        @DeleteMapping("/general/delete/comment/{commentId}")
    public ResponseEntity<String> deleteComment(@PathVariable Integer commentId) {
        try {
            commentService.deleteComment(commentId);
            return ResponseEntity.ok("Xóa bình luận thành công!");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Xóa bình luận thất bại: " + e.getMessage());
        }
    }
}