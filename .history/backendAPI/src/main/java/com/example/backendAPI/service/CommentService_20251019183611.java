package com.example.backendAPI.service;



import java.util.Date;
import java.util.List;
import java.util.Optional;

import javax.xml.stream.events.Comment;

import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;

import com.example.backendAPI.domain.Comments;
import com.example.backendAPI.domain.Courses;
import com.example.backendAPI.domain.Users;
import com.example.backendAPI.repository.CommentRepository;
import com.example.backendAPI.repository.CourseRepository;
import com.example.backendAPI.repository.UserRepository;

import jakarta.transaction.Transactional;

@Service
public class CommentService {
   private  final CommentRepository commentRepository;
   private final UserRepository userRepository;
   private final CourseRepository courseRepository;
   public CommentService (CommentRepository commentRepository,UserRepository userRepository,CourseRepository courseRepository){
        this.commentRepository=commentRepository;
        this.userRepository=userRepository;
        this.courseRepository=courseRepository;
   }
    public Users getUserLogined(){
         Object principal = SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        String username;

        if (principal instanceof UserDetails) {
            username = ((UserDetails) principal).getUsername();
        } else {
            username = principal.toString();
        }

        Optional<Users> user = userRepository.findByEmail(username);
        if (user.isEmpty()) {
            throw new RuntimeException("Không tìm thấy teacher có email: " + username + " đang đăng nhập.");
        }
         return  user.get();
    }
   // comment
   @Transactional
   public void createComment(Comments comment , Integer courseId){
    Courses course = courseRepository.findById(courseId).orElseThrow(()-> new RuntimeException("không tìm thấy course id"));
    comment.setUser(getUserLogined());
    comment.setDate(new Date());
    comment.setCourse(course);
    comment.setParentComment(null);
    commentRepository.save(comment);
   }
   // reply
   @Transactional
   public void replyComment(Comments commentReply,Integer CommentParentId ){
    Comments comment = commentRepository.findById(CommentParentId).orElseThrow(()->  new RuntimeException("không tìm thấy id"));
    commentReply.setParentComment(comment);
    commentReply.setDate(new Date());
    commentReply.setUser(getUserLogined());
    commentReply.setCourse(comment.getCourse());
    commentRepository.save(commentReply);
   }
   @Transactional
   public  List<Comments> getCommentForCourse(Integer courseId){
    Courses course = courseRepository.findById(courseId).orElseThrow(()-> new RuntimeException("không tìm thấy course "+courseId));
    List<Comments> comments = commentRepository.findByCourse(course);
    return  comments;
    
   }

}
