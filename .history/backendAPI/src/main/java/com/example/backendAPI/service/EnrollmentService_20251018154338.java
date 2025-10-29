package com.example.backendAPI.service;

import java.util.Date;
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
            throw new RuntimeException("Không tìm thấy user có email: " + username + " đang đăng nhập.");
        }
         return  user.get();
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
            throw new RuntimeException("Không tìm thấy teacher có email: " + username + " đang đăng nhập.");
        }

        return courseRepository.findByTeacher(teacher.get());
    }

    public List<Enrollments> getEnrollmentForStudent(){
           return enrollmentRepository.findByUser(getUserLogined());
    }

    // Đăng ký khóa học
    public void createEnrollment(Enrollments enrollment, Integer courseId){
        Users currentUser = getUserLogined(); // Lấy thông tin người dùng đang đăng nhập

        // 1. Kiểm tra xem người dùng đã có đơn đăng ký PENDING hoặc COMPLETED cho khóa học này chưa
        boolean alreadyEnrolled = enrollmentRepository.findByUserAndCourseCourseId(currentUser, courseId)
            .stream()
            .anyMatch(e -> "PENDING".equalsIgnoreCase(e.getStatus()) || "COMPLETED".equalsIgnoreCase(e.getStatus()));

        if (alreadyEnrolled) {
            throw new RuntimeException("Bạn đã đăng ký hoặc đang chờ xử lý cho khóa học này.");
        }

        Optional<Courses> courseOpt = courseRepository.findById(courseId);
        if(courseOpt.isPresent()){
            enrollment.setCourse(courseOpt.get());
            enrollment.setUser(currentUser); // Gán người dùng hiện tại vào đơn đăng ký
            enrollment.setStatus("PENDING");
            enrollment.setDate(new Date());
            enrollmentRepository.save(enrollment);
        }
        else{
            throw new RuntimeException("Không tìm thấy khóa học với ID: " + courseId);
        }
    }

    // Hủy đăng ký
    public void cancelEnrollment(Integer id){
        Optional<Enrollments> enrollmentOpt = enrollmentRepository.findById(id);
        if(enrollmentOpt.isPresent()){
            Enrollments enrollmentToUpdate = enrollmentOpt.get();
            // Chỉ cho phép hủy đơn đăng ký ở trạng thái PENDING
            if ("PENDING".equalsIgnoreCase(enrollmentToUpdate.getStatus())) {
                enrollmentToUpdate.setStatus("CANCELLED");
                enrollmentRepository.save(enrollmentToUpdate);
            } else {
                throw new RuntimeException("Không thể hủy đơn đăng ký không ở trạng thái PENDING. Trạng thái hiện tại: " + enrollmentToUpdate.getStatus());
            }
        } else {
            throw new RuntimeException("Không tìm thấy đơn đăng ký với ID: " + id);
        }
    }

    // Lấy danh sách đăng ký cho giáo viên
    public List<Enrollments> getEnrollmentForTeacher(){
      return  enrollmentRepository.findByCourseIn(getCoursesByLoggedInTeacher());
    }

    // Lấy danh sách đăng ký cho admin
    public List<Enrollments> getEnrollmentForAdmin(){
        return  enrollmentRepository.findAll();
    }
}