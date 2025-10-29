package com.example.backendAPI.service;



import org.springframework.stereotype.Service;

import com.example.backendAPI.domain.Comments;
import com.example.backendAPI.repository.CommentRepository;

@Service
public class CommentService {
   private  final CommentRepository commentRepository;
   
   public CommentService (CommentRepository commentRepository){
        this.commentRepository=commentRepository;
   }
   // comment
   public void createComment(Comments comment){
    
   }

}
