package com.example.backendAPI.domain;

import java.util.Date;
import java.util.List;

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
    private  Date date;
    private int rating;
    @ManyToOne
    @JoinColumn(name="parent_comment_id")
    private Comments parentComment;
    @OneToMany(mappedBy="parentComment")
    private List<Comments> replies;
    @ManyToOne
    @JoinColumn(name="user_id", nullable=false)
    private Users user;
    @ManyToOne
    @JoinColumn(name="course_id", nullable=false)
    private Courses course;

}
