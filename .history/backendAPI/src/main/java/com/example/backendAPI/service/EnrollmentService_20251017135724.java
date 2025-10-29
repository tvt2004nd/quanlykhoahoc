package com.example.backendAPI.service;

import java.util.List;
import java.util.Optional;

import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;

import com.example.backendAPI.domain.Courses;
import com.example.backendAPI.domain.Enrollments;
import com.example.backendAPI.domain.Users;
import com.example.backendAPI.repository.CourseRepository;
import com.example.backendAPI.repository.EnrollmentRepository;
import com.example.backendAPI.repository.UserRepository;

@Service
public class EnrollmentService {
    private final EnrollmentRepository enrollmentRepository;
    private final UserRepository userRepository;
    private  final  CourseRepository courseRepository;
    public EnrollmentService(EnrollmentRepository enrollmentRepository, UserRepository userRepository,CourseRepository courseRepository){
       this.enrollmentRepository=enrollmentRepository;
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
    
    public List<Enrollments> getEnrollmentForStudent(){
           return enrollmentRepository.findByUser(getUserLogined());
        
    }
    // dang ki khoa hoc
    public void createEnrollment(Enrollments enrollment, Integer courseId){
        Optional<Courses> courseOpt = courseRepository.findById(courseId);
        if(courseOpt.isPresent()){
            enrollment.setCourse(courseOpt.get());
            enrollment.setUser(getUserLogined());
            enrollment.setStastus("PENDING");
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
            enrollmentOpt.get().setStastus("CANCELLED");
        }
    }
    // lấy danh sách cho giáo viê
    public List<Enrollments> getEnrollmentForTeacher(){
        return  enrollmentRepository.findByUser(getUserLogined());
    }
    //lay danh sách cho admin
    public List<Enrollments> getEnrollmentForAdmin(){
        return  enrollmentRepository.findAll();
    }
}
