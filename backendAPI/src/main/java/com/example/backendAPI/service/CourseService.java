package com.example.backendAPI.service;

import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.Date;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.example.backendAPI.domain.Comments;
import com.example.backendAPI.domain.Courses;
import com.example.backendAPI.domain.Enrollments;
import com.example.backendAPI.domain.Teachers;
import com.example.backendAPI.domain.Users;
import com.example.backendAPI.repository.CourseRepository;
import com.example.backendAPI.repository.EnrollmentRepository;
import com.example.backendAPI.repository.TeacherRepository;
import com.example.backendAPI.repository.UserRepository;

@Service
public class CourseService {
    @Value("${file.upload-dir}")
    private String uploadDir;
    private final CourseRepository courseRepository;
    private final TeacherRepository teacherRepository;
    private final UserRepository userRepository; 
    private final  EnrollmentRepository enrollmentRepository;

    public CourseService(CourseRepository courseRepository, TeacherRepository teacherRepository, UserRepository userRepository,EnrollmentRepository enrollmentRepository) {
        this.courseRepository = courseRepository;
        this.teacherRepository = teacherRepository;
        this.userRepository = userRepository;
        this.enrollmentRepository=enrollmentRepository;
    }

    public List<Courses> getAllCourses() {
        return courseRepository.findAll();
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
    public void createCourse(Courses courses, MultipartFile imageCourse) {
        // Lấy thông tin người dùng hiện tại
        Object principal = SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        String username;

        if (principal instanceof UserDetails) {
            username = ((UserDetails) principal).getUsername();
        } else {
            username = principal.toString();
        }


        Optional<Teachers> teacher = teacherRepository.findByUserEmail(username); 
        if (teacher.isEmpty()) {
            throw new RuntimeException("Không tìm thấy teacher có email: " + username);
        }

        // Gán thông tin cho course
        courses.setTeacher(teacher.get());
        courses.setStatus("Waiting");

        // Xử lý ảnh nếu có
        if (imageCourse != null && !imageCourse.isEmpty()) {
            try {
                Path uploadPath = Paths.get(uploadDir);
                Files.createDirectories(uploadPath);

                String filename = System.currentTimeMillis() + "_" + imageCourse.getOriginalFilename();
                Path filePath = uploadPath.resolve(filename);

                imageCourse.transferTo(filePath.toFile());
                courses.setImage(filename);

            } catch (Exception e) {
                throw new RuntimeException("Lỗi upload ảnh trong createCourse: " + e.getMessage(), e);
            }
        }

        // Lưu course vào DB
        courseRepository.save(courses);
    }

    public Courses getCourseById(Integer id) {
        return courseRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy khóa học có id: " + id));
    }

    public void deleteCourse(Integer id) {
        Optional<Courses> course = courseRepository.findById(id);
        courseRepository.delete(course.get());
    }
     public Courses getActivatedCourseByIdForStudent(Integer courseId) {
        return courseRepository.findById(courseId)
                               .filter(course -> "Activate".equals(course.getStatus()))
                               .orElseThrow(() -> new RuntimeException("Không tìm thấy khóa học đang hoạt động với ID: " + courseId));
    }
    public void updateCourse(Courses updatedCourse, Integer id, MultipartFile imageCourse) {
        Courses existingCourse = courseRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy khóa học với ID: " + id));

        // Cập nhật các thông tin cơ bản
        existingCourse.setCategory(updatedCourse.getCategory());
        existingCourse.setDescription(updatedCourse.getDescription());
        existingCourse.setName(updatedCourse.getName());
        existingCourse.setPrice(updatedCourse.getPrice());

        // Nếu người dùng upload ảnh mới
        if (imageCourse != null && !imageCourse.isEmpty()) {
            try {
                Path uploadPath = Paths.get(uploadDir);
                Files.createDirectories(uploadPath);

                String filename = System.currentTimeMillis() + "_" + imageCourse.getOriginalFilename();
                Path filePath = uploadPath.resolve(filename);
                imageCourse.transferTo(filePath.toFile());

                // Xóa ảnh cũ (nếu có)
                if (existingCourse.getImage() != null) {
                    Path oldImagePath = uploadPath.resolve(existingCourse.getImage());
                    Files.deleteIfExists(oldImagePath);
                }

                existingCourse.setImage(filename);
            } catch (Exception e) {
                throw new RuntimeException("Lỗi upload ảnh: " + e.getMessage(), e);
            }
        }

        courseRepository.save(existingCourse);
    }

    public void confirmCourseByAdmin(Integer id) {
        Courses course = courseRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy khóa học để xác nhận"));
        course.setStatus("Activate");
        courseRepository.save(course);
    }
    //lấy teacher bằng id ở bảng course
    public Optional<Users> getUserByCourseId(Integer courseId) {
        Optional<Courses> courseOpt = courseRepository.findById(courseId);
        if (courseOpt.isEmpty()) {
            return Optional.empty();
        }

        Teachers teacher = courseOpt.get().getTeacher();
        if (teacher == null || teacher.getUser() == null) {
            return Optional.empty();
        }

        return Optional.of(teacher.getUser());
    }
    

    //lấy khóa học đã activate để hiển thị cho sinh viên
    public List<Courses> getCourseForStudent(){
        List<Courses> listCourse =courseRepository.findByStatus("Activate");
        return  listCourse;
    }
    public List<Courses> findCoursesByTeacherId(Integer teacherId) {
    return courseRepository.findByTeacher_Id(teacherId);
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
    //lấy danh sách khóa học cho sinh viên đã thanh toán
    public List<Courses> getListCourseForStudentBought() {
        Users user = getUserLogined();
        List<Enrollments> enrollments = enrollmentRepository.findByUserAndStatus(user, "COMPLETED");

        List<Courses> courses = enrollments.stream()
                                        .map(Enrollments::getCourse)
                                        .collect(Collectors.toList());
        return courses;
    }
        public List<Courses> getListCourseForStudentBought(Integer userId) {
        Users user = userRepository.findById(userId).orElseThrow(()-> new RuntimeException("không tìm thấy user"));
        List<Enrollments> enrollments = enrollmentRepository.findByUserAndStatus(user, "COMPLETED");

        List<Courses> courses = enrollments.stream()
                                        .map(Enrollments::getCourse)
                                        .collect(Collectors.toList());
        return courses;
    }
    public List<Courses> getListCourseStudentBoughtForTeacher(Integer userId) {
        // Lấy giáo viên hiện tại (đang đăng nhập)
        

        if (getUserLogined().getTeacher() == null) {
            throw new RuntimeException("Người dùng hiện tại không phải là giáo viên");
        }

        Teachers teacher = getUserLogined().getTeacher();

        // Lấy thông tin học sinh cần xem
        Users student = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy học sinh"));

        // Lấy các enrollment có status = COMPLETED
        List<Enrollments> enrollments = enrollmentRepository.findByUserAndStatus(student, "COMPLETED");

        // Chỉ lấy khóa học do chính giáo viên hiện tại tạo ra
        List<Courses> courses = enrollments.stream()
                .map(Enrollments::getCourse)
                .filter(course -> course.getTeacher().getId() == teacher.getId())
                .collect(Collectors.toList());

        return courses;
    }
        // ✅ 1. Khóa học nổi bật (Top Rated)
    public List<Courses> getTopRatedCourses() {
        List<Courses> allCourses = courseRepository.findAll();

        return allCourses.stream()
                .sorted((c1, c2) -> Double.compare(getAverageRating(c2), getAverageRating(c1)))
                .limit(6)
                .collect(Collectors.toList());
    }

    private double getAverageRating(Courses course) {
        if (course.getComments() == null || course.getComments().isEmpty()) return 0.0;

        List<Comments> studentComments = course.getComments().stream()
                .filter(c -> c.getUser() != null &&
                        c.getUser().getUserRoles().stream()
                                .anyMatch(r -> r.getRole().getName().equals("ROLE_STUDENT")))
                .collect(Collectors.toList());

        if (studentComments.isEmpty()) return 0.0;

        return studentComments.stream()
                .mapToDouble(Comments::getRating)
                .average()
                .orElse(0.0);
    }

    // ✅ 2. Khóa học đang giảm giá
    public List<Courses> getCoursesWithPromotionActive() {
        Date today = new Date();
        return courseRepository.findAll().stream()
                .filter(c -> c.getPromotion() != null)
                .filter(c -> {
                    var p = c.getPromotion();
                    return p.getStart_date().before(today) && p.getEnd_date().after(today);
                })
                .limit(6)
                .collect(Collectors.toList());
    }

    // ✅ 3. Gợi ý khóa học của giảng viên nổi bật
    public List<Courses> getCoursesByTopTeacher() {
        List<Teachers> teachers = teacherRepository.findAll();

        Teachers topTeacher = teachers.stream()
                .max(Comparator.comparingInt(t ->
                        t.getCourses().stream()
                                .mapToInt(c -> c.getEnrollments().size())
                                .sum()))
                .orElse(null);

        if (topTeacher == null) return new ArrayList<>();

        return topTeacher.getCourses().stream().limit(6).collect(Collectors.toList());
    }
        // ====== Khóa học miễn phí ======
    public List<Courses> getFreeCourses() {
        return courseRepository.findTop8ByPriceOrderByIdDesc(0);
    }

    // ====== Khóa học mới ra mắt ======
    public List<Courses> getNewestCourses() {
        return courseRepository.findTop8ByOrderByIdDesc();
    }
}

