package com.example.backendAPI.domain;

import java.util.Date;
import java.util.List;

import org.springframework.format.annotation.DateTimeFormat;

import com.fasterxml.jackson.annotation.JsonBackReference;
import com.fasterxml.jackson.annotation.JsonFormat;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonManagedReference;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;

@Entity
// Bỏ proxy hibernate ra khi serialize JSON
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
public class Comments {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int id;

    private String content;

   @DateTimeFormat(pattern = "yyyy-MM-dd") // để nhận từ form hoặc request param
 @JsonFormat(pattern = "yyyy-MM-dd", timezone = "Asia/Ho_Chi_Minh") 
    private Date date;

    private int rating;

    // Danh sách reply
 @OneToMany(
    mappedBy = "parentComment",
    cascade = CascadeType.REMOVE,   
    orphanRemoval = true             
)
@JsonManagedReference(value = "comment-reply")
    private List<Comments> replies;

    // Comment cha
    @ManyToOne
    @JsonBackReference(value = "comment-reply")
    @JoinColumn(name = "parent_comment_id")
    private Comments parentComment;

    // Người viết comment
    @ManyToOne
    @JoinColumn(name = "user_id")
    @JsonIgnoreProperties({
        "password", "userRoles", "comments", "enrollments",
        "payments", "teacher", "resetPasswordTokens",
        "hibernateLazyInitializer", "handler"
    })
    private Users user;

    // Khóa ngoại đến khóa học
    @ManyToOne
    @JoinColumn(name = "course_id", nullable = false)
    @JsonBackReference(value = "course-comment")
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private Courses course;

    // ====== Getters/Setters ======

    public int getId() { return id; }
    public void setId(int id) { this.id = id; }

    public String getContent() { return content; }
    public void setContent(String content) { this.content = content; }

    public Date getDate() { return date; }
    public void setDate(Date date) { this.date = date; }

    public int getRating() { return rating; }
    public void setRating(int rating) { this.rating = rating; }

    public List<Comments> getReplies() { return replies; }
    public void setReplies(List<Comments> replies) { this.replies = replies; }

    public Comments getParentComment() { return parentComment; }
    public void setParentComment(Comments parentComment) { this.parentComment = parentComment; }

    public Users getUser() { return user; }
    public void setUser(Users user) { this.user = user; }

    public Courses getCourse() { return course; }
    public void setCourse(Courses course) { this.course = course; }
}
