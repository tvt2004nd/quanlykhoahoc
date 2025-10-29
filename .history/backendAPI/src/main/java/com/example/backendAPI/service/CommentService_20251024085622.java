package com.example.backendAPI.service;

import java.util.Date;
import java.util.List;
import java.util.Optional;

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
    private final CommentRepository commentRepository;
    private final UserRepository userRepository;
    private final CourseRepository courseRepository;

    public CommentService(CommentRepository commentRepository, UserRepository userRepository, CourseRepository courseRepository) {
        this.commentRepository = commentRepository;
        this.userRepository = userRepository;
        this.courseRepository = courseRepository;
    }

    public Users getUserLogined() {
        Object principal = SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        String username;

        if (principal instanceof UserDetails) {
            username = ((UserDetails) principal).getUsername();
        } else {
            username = principal.toString();
        }

        Optional<Users> user = userRepository.findByEmail(username);
        if (user.isEmpty()) {
            throw new RuntimeException("Không tìm thấy người dùng có email: " + username + " đang đăng nhập.");
        }
        return user.get();
    }

    // comment
    @Transactional
    public void createComment(Comments comment, Integer courseId) {
        Courses course = courseRepository.findById(courseId)
                                         .orElseThrow(() -> new RuntimeException("Không tìm thấy khóa học với ID: " + courseId));
        Users currentUser = getUserLogined();

        // Kiểm tra nếu đây là bình luận gốc và có rating
        if (comment.getParentComment() == null && comment.getRating() > 0) {
            // Cập nhật lời gọi phương thức
            Optional<Comments> existingRating = commentRepository.findByUserAndCourseAndParentCommentIsNullAndRatingGreaterThan(currentUser, course, 0);
            if (existingRating.isPresent()) {
                throw new RuntimeException("Bạn đã đánh giá khóa học này rồi. Vui lòng sửa bình luận hiện có nếu muốn thay đổi đánh giá.");
            }
        }
        
        comment.setUser(currentUser);
        comment.setDate(new Date());
        comment.setCourse(course);
        comment.setParentComment(null); // Đảm bảo đây là comment gốc khi tạo qua endpoint này
        commentRepository.save(comment);
    }

    // reply
    @Transactional
    public void replyComment(Comments commentReply, Integer commentParentId) {
        // 1. Load Parent Comment (Persistent)
        Comments parentComment = commentRepository.findById(commentParentId)
                                                  .orElseThrow(() -> new RuntimeException("Không tìm thấy comment gốc có ID: " + commentParentId));
        
        // 2. Lấy đối tượng Users (có thể là detached/transient) để lấy ID
        Users detachedUser = getUserLogined(); 
        
        // **FIX LỖI TransientObjectException:** 
        // Lấy một proxy (tham chiếu) của User. Proxy này là Persistent và chỉ yêu cầu ID.
        // Đây là cách an toàn để thiết lập quan hệ ManyToOne.
        Users persistentUser = userRepository.getReferenceById(detachedUser.getId()); 
        
        commentReply.setParentComment(parentComment);
        commentReply.setDate(new Date());
        commentReply.setUser(persistentUser); // Gán đối tượng Persistent (proxy)
        commentReply.setCourse(parentComment.getCourse());
        commentReply.setRating(0); // Đảm bảo các phản hồi không có rating
        
        // **Tùy chọn:** Đảm bảo tính nhất quán của collection của Parent Comment
        if (parentComment.getReplies() != null) {
             parentComment.getReplies().add(commentReply);
        }
        
        commentRepository.save(commentReply);
    }

@Transactional
public List<Comments> getRootCommentsForCourse(Integer courseId) {
    Courses course = courseRepository.findById(courseId)
            .orElseThrow(() -> new RuntimeException("Không tìm thấy khóa học với ID: " + courseId));
    // Lấy comment gốc (parentComment IS NULL)
    return commentRepository.findByCourseAndParentCommentIsNullOrderByDateDesc(course);
}

@Transactional
public List<Comments> getRepliesForComment(Integer commentId) {
    Comments parent = commentRepository.findById(commentId)
            .orElseThrow(() -> new RuntimeException("Không tìm thấy bình luận cha có ID: " + commentId));
    return commentRepository.findByParentCommentOrderByDateAsc(parent);
}

// In CommentService.java
@Transactional
public void updateComment(Integer commentId, String newContent, Integer newRating) {
    Users currentUser = getUserLogined();
    Comments existingComment = commentRepository.findById(commentId)
            .orElseThrow(() -> new RuntimeException("Không tìm thấy bình luận có ID: " + commentId));

    // Kiểm tra quyền chỉnh sửa: chỉ chủ bình luận hoặc admin
    boolean isOwner = existingComment.getUser().getId()==currentUser.getId(); // Use .equals for object comparison
    boolean isAdmin = currentUser.getUserRoles().stream()
            .anyMatch(role -> role.getRole().getName().equalsIgnoreCase("ADMIN"));

    if (!isOwner && !isAdmin) {
        throw new RuntimeException("Bạn không có quyền chỉnh sửa bình luận này.");
    }

    // Nếu là bình luận gốc, có thể cập nhật rating
    if (existingComment.getParentComment() == null && newRating != null) {
        // Here, if you want to ensure a user only has *one* rating, you'd check
        // if changing this rating conflicts with another existing rating by *this user*
        // for *this course*. But usually, an edit means changing the existing one.
        existingComment.setRating(newRating);
    }

    // Cập nhật nội dung và ngày sửa
    existingComment.setContent(newContent);
    existingComment.setDate(new Date()); // Update last modified date
    
    commentRepository.save(existingComment);
}
@Transactional
public void deleteComment(int commentId) {
    Users user = getUserLogined(); // Lấy User (có thể là detached/persistent)

    // Dùng getReferenceById để đảm bảo User là persistent nếu cần
    Users currentUser = userRepository.getReferenceById(user.getId()); 
    // LƯU Ý: Phải đảm bảo getUserLogined() trả về User Entity có ID, 
    // và userRepository.getReferenceById() có sẵn (hoặc dùng findById như ban đầu)
    
    Comments comment = commentRepository.findById(commentId)
            .orElseThrow(() -> new RuntimeException("Comment not found"));

    // Kiểm tra quyền
    if (!canDeleteComment(currentUser, comment)) {
        throw new RuntimeException("Bạn không có quyền xóa bình luận này");
    }

    // Xử lý quan hệ parent-child (reply)
    // Nếu là reply (có parentComment), ta phải xóa nó khỏi collection replies của parent
    if (comment.getParentComment() != null) {
        Comments parent = comment.getParentComment();
        
        // **FIX:** Chỉ xóa comment (reply) này khỏi collection của parent
        if (parent.getReplies() != null) {
            // Loại bỏ reply khỏi collection của cha
            parent.getReplies().removeIf(r -> r.getId() == commentId);
        }
        // Ngắt liên kết từ reply đến parent (Cần thiết)
        comment.setParentComment(null); 
    }

    // Xử lý quan hệ với Course
    if (comment.getCourse() != null) {
        Courses course = comment.getCourse();
        if (course.getComments() != null) {
            course.getComments().removeIf(c -> c.getId() == commentId);
        }
        comment.setCourse(null);
    }

    // Xử lý quan hệ với User
    if (comment.getUser() != null) {
        Users cUser = comment.getUser();
        if (cUser.getComments() != null) {
             // **QUAN TRỌNG:** Nếu cUser là đối tượng Detached, thao tác này có thể không hiệu quả. 
             // Nên dùng getReferenceById cho cUser nếu nó không phải là currentUser đang được quản lý.
             // Tuy nhiên, vì comment.getUser() là một đối tượng persistent được fetch cùng comment, 
             // ta chỉ cần đảm bảo nó được thao tác trong transaction.
            cUser.getComments().removeIf(c -> c.getId() == commentId);
        }
        comment.setUser(null);
    }
    
    // 🧹 Xóa comment chính.
    commentRepository.deleteById(commentId);
}

    private boolean canDeleteComment(Users user, Comments comment) {
        boolean isStudentOwner = user.getUserRoles().stream()
                .anyMatch(role -> role.getRole().getName().equals("ROLE_STUDENT"))
                && comment.getUser().getId() == user.getId();

        boolean isTeacherOwner = user.getUserRoles().stream()
                .anyMatch(role -> role.getRole().getName().equals("ROLE_TEACHER"))
                && comment.getCourse().getTeacher() != null
                && comment.getCourse().getTeacher().getUser().getId() == user.getId();

        return isStudentOwner || isTeacherOwner;
    }

@Transactional
    public List<Comments> getAllCommentsForCourseFlat(Integer courseId) {
        Courses course = courseRepository.findById(courseId)
                                         .orElseThrow(() -> new RuntimeException("Không tìm thấy khóa học với ID: " + courseId));
        return commentRepository.findByCourseOrderByDateAsc(course);
    }
public Users getUserComment(Integer commentId){
    Comments comment = commentRepository.findById(commentId).orElseThrow(()-> new RuntimeException("không tìm thấy comment"));
    Integer userId = comment.getUser().getId();
    Optional<Users> user = userRepository.findById(userId);
    return  user.get();
}

// lấy số sao trung bình]
public double getAverageRatingByStudentComments() {
        List<Comments> allComments = commentRepository.findAll();

        // Lọc các comment có user là ROLE_STUDENT
        List<Integer> studentRatings = allComments.stream()
                .filter(comment -> comment.getUser() != null
                        && comment.getUser().getUserRoles().stream()
                            .anyMatch(role -> role.getRole().getName().equalsIgnoreCase("ROLE_STUDENT")))
                .map(Comments::getRating)
                .filter(rating -> rating > 0)
                .toList();

        if (studentRatings.isEmpty()) {
            return 0.0;
        }

        double avg = studentRatings.stream()
                .mapToInt(Integer::intValue)
                .average()
                .orElse(0.0);

        // Làm tròn 1 chữ số thập phân
        return Math.round(avg * 10.0) / 10.0;
    }
     public double getAverageRatingByCourseAndRoleStudent(int courseId) {
        List<Comments> comments = commentRepository.findByCourse_Id(courseId);

        List<Integer> studentRatings = comments.stream()
                .filter(c -> c.getUser() != null &&
                        c.getUser().getUserRoles().stream()
                                .anyMatch(r -> r.getRole().getName().equalsIgnoreCase("ROLE_STUDENT")))
                .map(Comments::getRating)
                .filter(r -> r > 0)
                .toList();

        if (studentRatings.isEmpty()) return 0.0;

        return Math.round(studentRatings.stream().mapToInt(Integer::intValue).average().orElse(0.0) * 10.0) / 10.0;
    }
}