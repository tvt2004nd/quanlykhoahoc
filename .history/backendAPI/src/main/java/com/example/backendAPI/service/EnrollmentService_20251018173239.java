package com.example.backendAPI.service;

import java.util.Date;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors; // Import này để dùng .stream().collect()

import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;

import com.example.backendAPI.domain.Courses;
import com.example.backendAPI.domain.Enrollments;
import com.example.backendAPI.domain.Teachers;
import com.example.backendAPI.domain.Users;
import com.example.backendAPI.exception.EnrollmentAlreadyExistsException;
import com.example.backendAPI.repository.CourseRepository;
import com.example.backendAPI.repository.EnrollmentRepository;
import com.example.backendAPI.repository.TeacherRepository;
import com.example.backendAPI.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;


@Service
public class EnrollmentService {

    private static final Logger logger = LoggerFactory.getLogger(EnrollmentService.class);

    private final EnrollmentRepository enrollmentRepository;
    private final UserRepository userRepository;
    private final CourseRepository courseRepository;
    private final TeacherRepository teacherRepository;

    public EnrollmentService(EnrollmentRepository enrollmentRepository, UserRepository userRepository, CourseRepository courseRepository, TeacherRepository teacherRepository) {
        this.enrollmentRepository = enrollmentRepository;
        this.userRepository = userRepository;
        this.courseRepository = courseRepository;
        this.teacherRepository = teacherRepository;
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
            // Đây là một lỗi nghiêm trọng, vì người dùng đã đăng nhập nhưng không tìm thấy trong DB
            logger.error("Authenticated user with email {} not found in database.", username);
            throw new RuntimeException("Authenticated user not found in database.");
        }
        return user.get();
    }

    public List<Courses> getCoursesByLoggedInTeacher() {
        Object principal = SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        String username;

        if (principal instanceof UserDetails) {
            username = ((UserDetails) principal).getUsername();
        } else {
            username = principal.toString();
        }

        Optional<Teachers> teacher = teacherRepository.findByUserEmail(username);
        if (teacher.isEmpty()) {
            logger.warn("Teacher with email {} not found or is not a teacher role.", username);
            throw new RuntimeException("Không tìm thấy giáo viên với email: " + username + " đang đăng nhập.");
        }

        return courseRepository.findByTeacher(teacher.get());
    }

    public List<Enrollments> getEnrollmentForStudent() {
        Users currentUser = getUserLogined();
        if (currentUser == null) {
            logger.warn("Attempt to get enrollments for a null user.");
            return List.of(); // Trả về danh sách rỗng nếu không tìm thấy người dùng
        }
        return enrollmentRepository.findByUser(currentUser);
    }

    // đăng ký khóa học (chỉ nếu chưa có enrollment PENDING/COMPLETED)
    public void createEnrollment(Enrollments enrollment, Integer courseId) {
        Users currentUser = getUserLogined(); // user đang đăng nhập
        if (currentUser == null) {
            logger.error("Failed to create enrollment: current user is null.");
            throw new RuntimeException("Không tìm thấy người dùng đang đăng nhập.");
        }

        Optional<Courses> courseOpt = courseRepository.findById(courseId);
        if (courseOpt.isEmpty()) {
            logger.warn("Attempted to enroll in non-existent course with ID: {}", courseId);
            throw new RuntimeException("Không tìm thấy khóa học với ID: " + courseId);
        }
        Courses course = courseOpt.get();

        List<Enrollments> existingEnrollments = enrollmentRepository.findByUser(currentUser);

        boolean hasActiveEnrollment = existingEnrollments.stream()
                .anyMatch(e -> e != null && // Thêm kiểm tra null cho từng enrollment
                            e.getCourse() != null && // Thêm kiểm tra null cho Course trong enrollment
                            e.getCourse().getId().equals(courseId) && // Dùng .equals() cho Integer
                            e.getStatus() != null && // Thêm kiểm tra null cho Status
                            (e.getStatus().equals("PENDING") || e.getStatus().equals("COMPLETED"))
                );

        if (hasActiveEnrollment) {
            logger.info("User {} already has an active enrollment for course {}", currentUser.getEmail(), courseId);
            throw new EnrollmentAlreadyExistsException(
                    "Bạn đã đăng ký khóa học này hoặc đã thêm vào giỏ hàng. Không thể thêm lần nữa."
            );
        }

        enrollment.setCourse(course);
        enrollment.setUser(currentUser);
        enrollment.setStatus("PENDING");
        enrollment.setDate(new Date());
        enrollmentRepository.save(enrollment);
        logger.info("Enrollment created successfully for user {} in course {}", currentUser.getEmail(), courseId);
    }

    // hủy đăng kí
    public void cancelEnrollment(Integer id) {
        Optional<Enrollments> enrollmentOpt = enrollmentRepository.findById(id);
        if (enrollmentOpt.isPresent()) {
            Enrollments enrollmentToUpdate = enrollmentOpt.get();
            // Chỉ cho phép hủy nếu trạng thái là PENDING
            if ("PENDING".equals(enrollmentToUpdate.getStatus())) {
                enrollmentToUpdate.setStatus("CANCELLED");
                enrollmentRepository.save(enrollmentToUpdate);
                logger.info("Enrollment ID {} cancelled successfully.", id);
            } else {
                logger.warn("Attempt to cancel enrollment ID {} which is not in PENDING status.", id);
                throw new RuntimeException("Không thể hủy đơn đăng ký không ở trạng thái chờ duyệt.");
            }
        } else {
            logger.warn("Attempt to cancel non-existent enrollment with ID: {}", id);
            throw new RuntimeException("Không tìm thấy đơn đăng ký với ID: " + id);
        }
    }

    // lấy danh sách cho giáo viên
    public List<Enrollments> getEnrollmentForTeacher() {
        // Đảm bảo getCoursesByLoggedInTeacher() không trả về null hoặc ném RuntimeException
        try {
            List<Courses> teacherCourses = getCoursesByLoggedInTeacher();
            if (teacherCourses.isEmpty()) {
                return List.of(); // Trả về danh sách rỗng nếu giáo viên không có khóa học nào
            }
            return enrollmentRepository.findByCourseIn(teacherCourses);
        } catch (RuntimeException e) {
            logger.error("Error retrieving teacher courses for enrollments: {}", e.getMessage());
            throw e; // Ném lại để GlobalExceptionHandler xử lý
        }
    }

    // lấy danh sách cho admin
    public List<Enrollments> getEnrollmentForAdmin() {
        return enrollmentRepository.findAll();
    }
}