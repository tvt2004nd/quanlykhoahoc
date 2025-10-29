package com.example.backendAPI.controller;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.example.backendAPI.domain.Comments;
import com.example.backendAPI.service.CommentService;

@RestController
public class CommentController {
    private final CommentService commentService;
    public CommentController(CommentService commentService){
        this.commentService=commentService;
    }

    // Accept generic JSON payload and map fields manually to avoid Jackson/JPA mapping problems.
    @PostMapping(value="/general/create/comment/course/{courseId}", consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<String> createComment(@RequestBody Map<String, Object> payload, @PathVariable Integer courseId) {
        try {
            Comments comment = new Comments();
            if (payload.get("content") != null) comment.setContent(payload.get("content").toString());
            if (payload.get("rating") != null) {
                try {
                    comment.setRating(Integer.parseInt(payload.get("rating").toString()));
                } catch (NumberFormatException nfe) {
                    comment.setRating(0);
                }
            } else {
                comment.setRating(0);
            }
            commentService.createComment(comment, courseId);
            return ResponseEntity.ok().body("Tạo bình luận thành công!");
        } catch (Exception e) {
            e.printStackTrace();
            return  ResponseEntity.badRequest().body("Tạo bình luận thất bại: " + e.getMessage());
        }
    }

    @PostMapping(value = "/general/reply/comment/{commentId}", consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<String> replyComment(@RequestBody Map<String, Object> payload, @PathVariable Integer commentId) {
        try {
            Comments commentReply = new Comments();
            if (payload.get("content") != null) commentReply.setContent(payload.get("content").toString());
            // ensure replies have no rating
            commentReply.setRating(0);
            commentService.replyComment(commentReply, commentId);
            return  ResponseEntity.ok().body("Trả lời bình luận thành công!");
        } catch (Exception e) {
            e.printStackTrace();
            return  ResponseEntity.badRequest().body("Trả lời bình luận thất bại: " + e.getMessage());
        }
    }

        @GetMapping("/general/comment/course/{courseId}")
public ResponseEntity<?> getRootComments(@PathVariable Integer courseId) {
        try {
            List<Comments> comments = commentService.getRootCommentsForCourse(courseId);

            if (comments.isEmpty()) {
                return ResponseEntity.ok(Map.of(
                        "courseId", courseId,
                        "message", "Khóa học này chưa có bình luận nào",
                        "comments", List.of()
                ));
            }

            return ResponseEntity.ok(Map.of(
                    "courseId", courseId,
                    "totalComments", comments.size(),
                    "comments", comments
            ));

        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of(
                    "error", e.getMessage()
            ));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.internalServerError().body(Map.of(
                    "error", "Đã xảy ra lỗi khi lấy bình luận"
            ));
        }
    }

        @GetMapping("/general/comment/replies/{commentId}")
        public ResponseEntity<List<Comments>> getReplies(@PathVariable Integer commentId) {
            try {
                List<Comments> replies = commentService.getRepliesForComment(commentId);
                return ResponseEntity.ok(replies);
            } catch (Exception e) {
                e.printStackTrace();
                return ResponseEntity.internalServerError().build();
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
            e.printStackTrace();
            return ResponseEntity.badRequest().body("Chỉnh sửa bình luận thất bại: " + e.getMessage());
        }
    }

    @DeleteMapping("/general/delete/comment/{commentId}")
    public ResponseEntity<?> deleteComment(@PathVariable int commentId) {
        commentService.deleteComment(commentId);
        return ResponseEntity.ok("Xóa bình luận thành công");
    }
     @GetMapping("/general/comment/course/{courseId}/all-flat")
    public ResponseEntity<List<Comments>> getAllCommentsForCourseFlat(@PathVariable Integer courseId) {
        try {
            List<Comments> comments = commentService.getAllCommentsForCourseFlat(courseId);
            return ResponseEntity.ok(comments);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.internalServerError().build();
        }
    }
    @GetMapping("general/average/rating")
    public ResponseEntity<?> getAverageRatingFromStudents() {
        try {
            double avgRating = commentService.getAverageRatingByStudentComments();
            Map<String, Object> response = new HashMap<>();
            response.put("averageRating", avgRating);
            response.put("message", "Lấy số sao trung bình từ sinh viên thành công!");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500).body(Map.of(
                    "error", "Không thể tính trung bình rating",
                    "details", e.getMessage()
            ));
        }
    }
    // ✅ Lấy trung bình sao theo từng khóa học
    @GetMapping("general/average/rating/{courseId}")
    public ResponseEntity<?> getAverageRatingByCourse(@PathVariable int courseId) {
        try {
            double avgRating = commentService.getAverageRatingByCourseAndRoleStudent(courseId);
            Map<String, Object> response = new HashMap<>();
            response.put("courseId", courseId);
            response.put("averageRating", avgRating);
            response.put("message", "Lấy số sao trung bình cho khóa học thành công!");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500).body(Map.of(
                    "error", "Không thể tính trung bình rating cho khóa học",
                    "details", e.getMessage()
            ));
        }
    }
}   