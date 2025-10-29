package com.example.backendAPI.service;

import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.List;
import java.util.Map;
import java.util.Optional;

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

@Service
public class EnrollmentService {
    private final EnrollmentRepository enrollmentRepository;
    private final UserRepository userRepository;
    private  final  CourseRepository courseRepository;
    private final TeacherRepository teacherRepository;
    public EnrollmentService(EnrollmentRepository enrollmentRepository, UserRepository userRepository,CourseRepository courseRepository,TeacherRepository teacherRepository){
       this.enrollmentRepository=enrollmentRepository;
       this.userRepository=userRepository;
       this.courseRepository=courseRepository;
       this.teacherRepository=teacherRepository;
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
    public List<Courses> getCoursesByLoggedInTeacher() {
        // Lấy thông tin người dùng hiện tại
        Object principal = SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        String username;

        if (principal instanceof UserDetails) {
            username = ((UserDetails) principal).getUsername();
        } else {
            username = principal.toString();
        }

        // Tìm teacher theo email đăng nhập
        Optional<Teachers> teacher = teacherRepository.findByUserEmail(username);
        if (teacher.isEmpty()) {
            throw new RuntimeException("Không tìm thấy teacher có email: " + username + " đang đăng nhập.");
        }

        // Trả về tất cả các khóa học của giáo viên này
        return courseRepository.findByTeacher(teacher.get());
    }
    public List<Enrollments> getEnrollmentForStudent(){
           return enrollmentRepository.findByUser(getUserLogined());
        
    }
    // dang ki khoa hoc
    // đăng ký khóa học (chỉ nếu chưa có enrollment PENDING/COMPLETED)
    public void createEnrollment(Enrollments enrollment, Integer courseId) {
    Users currentUser = getUserLogined(); // user đang đăng nhập

    Optional<Courses> courseOpt = courseRepository.findById(courseId);
    if (courseOpt.isEmpty()) {
        throw new RuntimeException("Không tìm thấy khóa học với ID: " + courseId);
    }
    Courses course = courseOpt.get();

    List<Enrollments> existingEnrollments = enrollmentRepository.findByUser(currentUser);

    boolean hasActiveEnrollment = existingEnrollments.stream()
            .anyMatch(e -> e.getCourse() != null &&
                        e.getCourse().getId() == courseId &&
                        e.getStatus() != null &&
                        (e.getStatus().equals("PENDING") || e.getStatus().equals("COMPLETED")));

    if (hasActiveEnrollment) {
        throw new EnrollmentAlreadyExistsException(
            "Bạn đã đăng ký khóa học này hoặc đã thêm vào giỏ hàng. Không thể thêm lần nữa."
        );
    }

    enrollment.setCourse(course);
    enrollment.setUser(currentUser);
    enrollment.setStatus("PENDING");
    enrollment.setDate(new Date());
    enrollmentRepository.save(enrollment);
}
public void createEnrollment(Map<String, Object> payload, Integer courseId) {
    Users currentUser = getUserLogined(); // user đang đăng nhập

    Courses course = courseRepository.findById(courseId)
            .orElseThrow(() -> new RuntimeException("Không tìm thấy khóa học với ID: " + courseId));

    List<Enrollments> existingEnrollments = enrollmentRepository.findByUser(currentUser);

    boolean hasActiveEnrollment = existingEnrollments.stream()
            .anyMatch(e -> e.getCourse() != null &&
                    e.getCourse().getId() == courseId &&
                    e.getStatus() != null &&
                    (e.getStatus().equals("PENDING") || e.getStatus().equals("COMPLETED")));

    if (hasActiveEnrollment) {
        throw new EnrollmentAlreadyExistsException(
                "Bạn đã đăng ký khóa học này hoặc đã thêm vào giỏ hàng. Không thể thêm lần nữa."
        );
    }

    Enrollments enrollment = new Enrollments();
    enrollment.setCourse(course);
    enrollment.setUser(currentUser);
    enrollment.setStatus(payload.getOrDefault("status", "PENDING").toString());
    
    // Nếu client muốn gửi date custom, parse từ payload
    if (payload.containsKey("date")) {
        try {
            String dateStr = payload.get("date").toString();
            SimpleDateFormat formatter = new SimpleDateFormat("yyyy-MM-dd");
            enrollment.setDate(formatter.parse(dateStr));
        } catch (Exception e) {
            enrollment.setDate(new Date()); // fallback
        }
    } else {
        enrollment.setDate(new Date());
    }

    enrollmentRepository.save(enrollment);
}

    //huy dang ki
    public void cancelEnrollment(Integer id){
        Optional<Enrollments> enrollmentOpt = enrollmentRepository.findById(id);
        if(enrollmentOpt.isPresent()){
            Enrollments enrollmentToUpdate = enrollmentOpt.get();
            enrollmentToUpdate.setStatus("CANCELLED");
            enrollmentRepository.save(enrollmentToUpdate); // <--- ADD THIS LINE
        } else {
            throw new RuntimeException("Không tìm thấy đơn đăng ký với ID: " + id); // Optional: Add better error handling
        }
    }
    // lấy danh sách cho giáo viên
    public List<Enrollments> getEnrollmentForTeacher(){
      return  enrollmentRepository.findByCourseIn(getCoursesByLoggedInTeacher());
    }
    //lay danh sách cho admin
    public List<Enrollments> getEnrollmentForAdmin(){
        return  enrollmentRepository.findAll();
    }
    public Courses getCourseByEnrollmentId(Integer enrollmentId) {
        Enrollments enrollment = enrollmentRepository.findById(enrollmentId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy enrollment với id = " + enrollmentId));

        Courses course = enrollment.getCourse();
        if (course == null) {
            throw new RuntimeException("Enrollment id " + enrollmentId + " không có khóa học nào liên kết.");
        }

        return course;
    }


}