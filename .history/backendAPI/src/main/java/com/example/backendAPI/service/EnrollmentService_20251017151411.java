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
public void createEnrollment(Enrollments enrollment, Integer courseId){
    Optional<Courses> courseOpt = courseRepository.findById(courseId);
    if(courseOpt.isPresent()){
        enrollment.setCourse(courseOpt.get());
        enrollment.setUser(getUserLogined());
        enrollment.setSta   tus("PENDING"); // Đã sửa lỗi chính tả từ "Stastus" thành "Status"
        enrollment.setDate(new Date()); // Thêm dòng này để thiết lập ngày đăng ký
        enrollmentRepository.save(enrollment);
    }
    else{
        throw  new RuntimeException("khong tim thay course");
    }
}
    //huy dang ki
    public void cancelEnrollment(Integer id){
        Optional<Enrollments> enrollmentOpt = enrollmentRepository.findById(id);
        if(enrollmentOpt.isPresent()){
            enrollmentOpt.get().setStatus("CANCELLED");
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
