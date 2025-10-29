package com.example.backendAPI.service;

import java.util.Date; // Import Date
import java.util.List;
import java.util.Optional;

import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;

import com.example.backendAPI.domain.Courses;
import com.example.backendAPI.domain.Enrollments;
import com.example.backendAPI.domain.Teachers;
import com.example.backendAPI.domain.Users;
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
            throw new RuntimeException("Không tìm thấy người dùng với email: " + username + " đang đăng nhập.");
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
            throw new RuntimeException("Không tìm thấy giáo viên với email: " + username + " đang đăng nhập.");
        }

        // Trả về tất cả các khóa học của giáo viên này
        return courseRepository.findByTeacher(teacher.get());
    }

    public List<Enrollments> getEnrollmentForStudent(){
           return enrollmentRepository.findByUser(getUserLogined());
    }

    // Đăng ký khóa học
    public Enrollments createEnrollment(Integer courseId){ // Corrected method signature
        Users currentUser = getUserLogined();
        Optional<Courses> courseOpt = courseRepository.findById(courseId);
        if(courseOpt.isPresent()){
            Courses course = courseOpt.get();

            // Check if student is already enrolled or has pending enrollment
            Optional<Enrollments> existingEnrollment = enrollmentRepository.findByUserAndCourse(currentUser, course);
            if (existingEnrollment.isPresent()) {
                Enrollments enroll = existingEnrollment.get();
                if (enroll.getStastus().equals("PENDING")) {
                    throw new RuntimeException("Bạn đã có khóa học này trong giỏ hàng.");
                } else if (enroll.getStastus().equals("COMPLETED")) {
                    throw new RuntimeException("Bạn đã đăng ký khóa học này rồi.");
                }
            }

            Enrollments enrollment = new Enrollments(); // Create new enrollment object
            enrollment.setCourse(course);
            enrollment.setUser(currentUser);
            enrollment.setStastus("PENDING");
            enrollment.setDate(new Date()); // Set the current date for the enrollment
            return enrollmentRepository.save(enrollment); // Return the saved enrollment
        } else {
            throw  new RuntimeException("Không tìm thấy khóa học.");
        }
    }

    // Hủy đăng ký
    public void cancelEnrollment(Integer id){
        Optional<Enrollments> enrollmentOpt = enrollmentRepository.findById(id);
        if(enrollmentOpt.isPresent()){
            Enrollments enrollment = enrollmentOpt.get();
            // Ensure the user canceling is the owner of the enrollment
            if (!enrollment.getUser().getId().equals(getUserLogined().getId())) {
                throw new RuntimeException("Bạn không có quyền hủy đơn đăng ký này.");
            }
            if (!enrollment.getStastus().equals("PENDING")) { // Only allow canceling PENDING enrollments
                throw new RuntimeException("Chỉ có thể hủy đơn đăng ký đang chờ xử lý.");
            }
            enrollment.setStastus("CANCELLED");
            enrollmentRepository.save(enrollment); // <--- SAVE THE UPDATED STATUS
        } else {
            throw new RuntimeException("Không tìm thấy đơn đăng ký để hủy.");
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
}