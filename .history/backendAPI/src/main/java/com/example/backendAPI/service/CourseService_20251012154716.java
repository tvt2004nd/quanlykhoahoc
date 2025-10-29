package com.example.backendAPI.service;

import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Service;

import com.example.backendAPI.domain.Courses;
import com.example.backendAPI.domain.Teachers;
import com.example.backendAPI.repository.CourseRepository;
import com.example.backendAPI.repository.TeacherRepository;

@Service
public class CourseService {
    private final CourseRepository courseRepository;
    private final TeacherRepository teacherRepository;
    public CourseService(CourseRepository courseRepository,TeacherRepository teacherRepository) {
        this.courseRepository = courseRepository;
        this.teacherRepository=teacherRepository;
    }
    public  List<Courses> getAllCourses() {
        return courseRepository.findAll();
    }
    public void  createCourse(Courses courses ,Integer id){
        Optional<Teachers> teachers= teacherRepository.findById(id);
        courses.setTeacher(teachers.get());
        courseRepository.save(courses);
    }
}
