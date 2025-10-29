// In CourseService.java
public List<Courses> getListCourseForStudentBought() {
    Users user = getUserLogined(); // This call should be checked first
    System.out.println("Fetching enrollments for user ID: " + user.getId() + " and status COMPLETED");
    List<Enrollments> enrollments = enrollmentRepository.findByUserAndStatus(user, "COMPLETED");
    System.out.println("Found " + enrollments.size() + " COMPLETED enrollments.");

    List<Courses> courses = enrollments.stream()
                                    .map(Enrollments::getCourse)
                                    .collect(Collectors.toList());
    System.out.println("Returning " + courses.size() + " courses.");
    return courses;
}