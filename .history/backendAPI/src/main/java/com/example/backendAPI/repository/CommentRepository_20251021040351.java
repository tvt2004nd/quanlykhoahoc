package com.example.backendAPI.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.example.backendAPI.domain.Comments;
import com.example.backendAPI.domain.Courses;
import com.example.backendAPI.domain.Users;

import java.util.List;
import java.util.Optional;


@Repository
public interface CommentRepository extends JpaRepository<Comments, Integer> {
    List<Comments> findByCourse(Courses course);
      List<Comments> findByCourseOrderByDateDesc(Courses course);

    /**
     * Finds a top-level comment (parentComment is null) by a specific user for a specific course
     * that has a rating greater than 0.
     * This is used to check if a user has already provided a star rating for a course.
     *
     * @param user The user who made the comment.
     * @param course The course the comment is for.
     * @param rating The minimum rating (should be 0 for 'greater than 0').
     * @return An Optional containing the comment if found, or empty otherwise.
     */
    Optional<Comments> findByUserAndCourseAndParentCommentIsNullAndRatingGreaterThan(Users user, Courses course, int rating);

    /**
     * Finds all top-level comments (parentComment is null) for a specific course,
     * ordered by date in ascending order.
     *
     * @param course The course for which to find top-level comments.
     * @return A list of top-level comments for the course, ordered by date (oldest first).
     */
    List<Comments> findByCourseAndParentCommentIsNullOrderByDateAsc(Courses course);
    List<Comments> findByParentComment(Comments parentComment);

}
