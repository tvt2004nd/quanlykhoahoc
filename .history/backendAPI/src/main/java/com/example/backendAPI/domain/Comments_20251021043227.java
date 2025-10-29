package com.example.backendAPI.domain;

import java.util.Date;
import java.util.List;

import com.fasterxml.jackson.annotation.JsonBackReference;
import com.fasterxml.jackson.annotation.JsonFormat;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonManagedReference;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;

@Entity
public class Comments {
    @Id
    @GeneratedValue(strategy=GenerationType.IDENTITY)
    private int id;
    private String content;
    @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd")
    private  Date date;
    private int rating;
    @OneToMany(mappedBy="parentComment")
    @JsonManagedReference(value="comment-reply")
    private List<Comments> replies;

    @ManyToOne
    @JsonBackReference(value="comment-reply")
    @JoinColumn(name="parent_comment_id")
    private Comments parentComment;

    @ManyToOne
    @JoinColumn(name="user_id", nullable=false)
   @JsonIgnoreProperties({
    "password", "userRoles", "comments", "enrollments", "payments", "teacher", "resetPasswordTokens"
}) 
    private Users user;
    @ManyToOne
    @JsonBackReference(value="course-comment")
    @JoinColumn(name="course_id", nullable=false)   
    private Courses course;
    public int getId() {
        return id;
    }
    public void setId(int id) {
        this.id = id;
    }
    public String getContent() {
        return content;
    }
    public void setContent(String content) {
        this.content = content;
    }
    public Date getDate() {
        return date;
    }
    public void setDate(Date date) {
        this.date = date;
    }
    public int getRating() {
        return rating;
    }
    public void setRating(int rating) {
        this.rating = rating;
    }
    public Comments getParentComment() {
        return parentComment;
    }
    public void setParentComment(Comments parentComment) {
        this.parentComment = parentComment;
    }
    public List<Comments> getReplies() {
        return replies;
    }
    public void setReplies(List<Comments> replies) {
        this.replies = replies;
    }
    public Users getUser() {
        return user;
    }
    public void setUser(Users user) {
        this.user = user;
    }
    public Courses getCourse() {
        return course;
    }
    public void setCourse(Courses course) {
        this.course = course;
    }

    @Override
    public String toString() {
        StringBuilder sb = new StringBuilder();
        sb.append("Comments{");
        sb.append("id=").append(id);
        sb.append(", content=").append(content);
        sb.append(", date=").append(date);
        sb.append(", rating=").append(rating);
        sb.append(", parentComment=").append(parentComment);
        sb.append(", replies=").append(replies);
        sb.append(", user=").append(user);
        sb.append(", course=").append(course);
        sb.append('}');
        return sb.toString();
    }

}
