package com.example.backendAPI.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.example.backendAPI.domain.Comments;
import com.example.backendAPI.domain.Courses;
import com.example.backendAPI.domain.Users;


@Repository
public interface CommentRepository extends JpaRepository<Comments, Integer> {
    List<Comments> findByCourse(Courses course);
  // Eagerly fetch user and parentComment to avoid N+1 problems or LazyInitializationException
    @EntityGraph(attributePaths = {"user", "parentComment"})
    List<Comments> findByCourseOrderByDateDesc(Courses course);

    // Make sure this method also fetches user for the check
    @EntityGraph(attributePaths = {"user"})
    Optional<Comments> findByUserAndCourseAndParentCommentIsNullAndRatingGreaterThan(Users user, Courses course, int rating);
    List<Comments> findByCourseAndParentCommentIsNullOrderByDateAsc(Courses course);
    List<Comments> findByParentComment(Comments parentComment);
     List<Comments>findByCourse_Teacher_Id(Integer teacherId);
     
    List<Comments> findByCourseAndParentCommentIsNullOrderByDateDesc(Courses course);
 List<Comments> findByCourseOrderByDateAsc(Courses course);
    List<Comments> findByParentCommentOrderByDateAsc(Comments parentComment);
    List<Comments> findByCourse_Id(Integer courseId);
}
