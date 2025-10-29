package com.example.backendAPI.service;

import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.example.backendAPI.domain.Courses;
import com.example.backendAPI.domain.Teachers;
import com.example.backendAPI.repository.CourseRepository;
import com.example.backendAPI.repository.TeacherRepository;
import com.example.backendAPI.repository.UserRepository;

@Service
public class CourseService {
     @Value("${file.upload-dir}") 
    private String uploadDir;
    private final CourseRepository courseRepository;
    private final TeacherRepository teacherRepository;
    private final  UserRepository userRepository;
    public CourseService(CourseRepository courseRepository,TeacherRepository teacherRepository,UserRepository userRepository) {
        this.courseRepository = courseRepository;
        this.teacherRepository=teacherRepository;
        this.userRepository=userRepository;
    }
    public  List<Courses> getAllCourses() {
        return courseRepository.findAll();
    }

    public void  createCourse(Courses courses ){
        Object principal = SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        String username;

        if (principal instanceof UserDetails) {
            username = ((UserDetails) principal).getUsername();
        } else {
            username = principal.toString();
        }
        Optional<Teachers> teacher = teacherRepository.findByEmail(username);
        if(teacher.isPresent()){
            courses.setTeacher(teacher.get());
            courses.setStatus("Waiting");
            courseRepository.save(courses);
        }
        else{
            throw  new  RuntimeException("không tìm thấy teacher");
        }
    }
    public Courses getCourseById(Integer id) {
        return courseRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy khóa học có id: " + id));
    }
    public  void deleteCourse(Integer id){
        Optional<Courses> course = courseRepository.findById(id);
        courseRepository.delete(course.get());
    }
    public void updateCourse(Courses courses , Integer id , MultipartFile imageCourse){
        Optional<Courses> courseOptional = courseRepository.findById(id);
        if(courseOptional.isPresent()){
            Courses oldCourses = courseOptional.get();
            oldCourses.setCategory(courses.getCategory());
            oldCourses.setDescription(courses.getDescription());
            oldCourses.setName(courses.getName());
            oldCourses.setPrice(courses.getPrice()); 
            courseRepository.save(oldCourses);
        }
        else{
            throw  new RuntimeException("không tìm thấy đối tượng");
        }


    }
    public void confirmCourseByAdmin(Integer id) {
        Courses course = courseRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy khóa học để xác nhận"));
        course.setStatus("Activate");
        courseRepository.save(course);
    }

}
