import React, { useEffect, useState } from "react";
// Ensure apiFetch is correctly imported from your utils
import { apiFetch } from "../../../utils/api";
import "./StudentsListForTeacher.css"; // We will update this CSS file
import { X } from "lucide-react";

const BASE_IMAGE_URL = "http://localhost:8080/uploads/";

// Component HeroSection ( giữ nguyên class names cho section này nếu nó dùng chung)
const TeacherHeroSection = () => {
  return (
    <section className="teacher-students-hero">
      <div className="teacher-hero-overlay"></div>
      <div className="teacher-hero-content">
        <h1 className="teacher-hero-title">Quản Lý Học Sinh</h1>
        <p className="teacher-hero-description">
          Nơi bạn có thể xem và quản lý tất cả học sinh đã đăng ký khóa học của
          mình.
        </p>
        <button className="teacher-hero-cta">Khám phá ngay</button>
      </div>
    </section>
  );
};

const StudentsListForTeacher = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    const fetchStudents = async () => {
      try {
        setLoading(true);
        // This API should list all students who have enrolled in *any* course by the teacher
        const data = await apiFetch("/teacher/students");
        setStudents(data);
        setLoading(false);
      } catch (err) {
        console.error("Failed to fetch students:", err);
        setError(err.message || "Không thể tải danh sách học sinh.");
        setLoading(false);
      }
    };

    fetchStudents();
  }, []);

  const handleViewDetails = (student) => {
    setSelectedStudent(student);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedStudent(null);
  };

  if (loading) {
    return (
      <div className="teacher-students-list-page teacher-loading-message">
        Đang tải danh sách học sinh...
      </div>
    );
  }

  if (error) {
    return (
      <div className="teacher-students-list-page teacher-error-message">
        Lỗi: {error}
      </div>
    );
  }

  return (
    <div className="teacher-students-list-page">
      <TeacherHeroSection />

      <div className="teacher-students-list-content">
        <h2 className="teacher-section-title">Học Sinh Của Bạn</h2>

        {students.length === 0 ? (
          <p className="teacher-no-students-message">
            Bạn chưa có học sinh nào đã hoàn thành khóa học của bạn.
          </p>
        ) : (
          <div className="teacher-students-grid">
            {students.map((student) => (
              <div key={student.id} className="teacher-student-card">
                <img
                  src={
                    student.avatar
                      ? `${BASE_IMAGE_URL}${student.avatar}`
                      : "https://via.placeholder.com/150"
                  }
                  alt={student.name || "Học viên"}
                  className="teacher-student-avatar"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = "https://via.placeholder.com/150"; // Fallback image
                  }}
                />
                <div className="teacher-student-info">
                  <h3 className="teacher-student-name">{student.name}</h3>
                  <p className="teacher-student-email">{student.email}</p>
                  {student.phone && (
                    <p className="teacher-student-phone">
                      SĐT: {student.phone}
                    </p>
                  )}
                  <button
                    className="teacher-detail-button"
                    onClick={() => handleViewDetails(student)}
                  >
                    Xem chi tiết
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {isModalOpen && selectedStudent && (
        <TeacherStudentDetailModal
          student={selectedStudent}
          onClose={closeModal}
        />
      )}
    </div>
  );
};

// Component Modal xem chi tiết học viên
const TeacherStudentDetailModal = ({ student, onClose }) => {
  const [boughtCourses, setBoughtCourses] = useState([]);
  const [coursesLoading, setCoursesLoading] = useState(true);
  const [coursesError, setCoursesError] = useState(null);

  useEffect(() => {
    const fetchBoughtCourses = async () => {
      if (!student || !student.id) return;

      try {
        setCoursesLoading(true);
        setCoursesError(null);
        const data = await apiFetch(`/teacher/students/${student.id}/courses`);
        setBoughtCourses(data);
      } catch (err) {
        console.error(
          `Failed to fetch courses for student ${student.id}:`,
          err
        );
        setCoursesError(
          err.message || "Không thể tải danh sách khóa học đã mua."
        );
      } finally {
        setCoursesLoading(false);
      }
    };

    fetchBoughtCourses();
  }, [student]); // Re-fetch when student prop changes

  return (
    <div className="teacher-modal-overlay" onClick={onClose}>
      <div
        className="teacher-modal-content"
        onClick={(e) => e.stopPropagation()}
      >
        <button className="teacher-modal-close-button" onClick={onClose}>
          <X size={24} />
        </button>
        <div className="teacher-modal-header">
          <img
            src={
              student.avatar
                ? `${BASE_IMAGE_URL}${student.avatar}`
                : "https://via.placeholder.com/100" // Fallback avatar for modal
            }
            alt={student.name || "Học viên"}
            className="teacher-modal-avatar"
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = "https://via.placeholder.com/100";
            }}
          />
          <h2 className="teacher-modal-title">{student.name}</h2>
          <p className="teacher-modal-subtitle">{student.email}</p>
        </div>
        <div className="teacher-modal-body">
          <div className="teacher-modal-section">
            <h3 className="teacher-section-heading">Thông tin cá nhân</h3>
            <p className="teacher-info-item">
              <strong className="teacher-info-label">Ngày sinh:</strong>{" "}
              {student.birthday
                ? new Date(student.birthday).toLocaleDateString()
                : "N/A"}
            </p>
            <p className="teacher-info-item">
              <strong className="teacher-info-label">Điện thoại:</strong>{" "}
              {student.phone || "N/A"}
            </p>
          </div>

          <div className="teacher-modal-section">
            <h3 className="teacher-section-heading">Khóa học đã mua của bạn</h3>
            {coursesLoading ? (
              <p className="teacher-loading-message">Đang tải khóa học...</p>
            ) : coursesError ? (
              <p className="teacher-error-message">{coursesError}</p>
            ) : boughtCourses.length > 0 ? (
              <ul className="teacher-modal-list teacher-course-list">
                {boughtCourses.map((course) => (
                  <li key={course.id} className="teacher-course-item">
                    <img
                      src={
                        course.image
                          ? `${BASE_IMAGE_URL}${course.image}`
                          : "https://via.placeholder.com/70x45"
                      }
                      alt={course.name}
                      className="teacher-course-image"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = "https://via.placeholder.com/70x45";
                      }}
                    />
                    <div className="teacher-course-info">
                      <p className="teacher-course-name">
                        <strong>{course.name}</strong>
                      </p>
                      <p className="teacher-course-price">
                        Giá: {course.price.toLocaleString()} VNĐ
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="teacher-no-data-message">
                Học viên này chưa mua khóa học nào của bạn.
              </p>
            )}
          </div>

          <div className="teacher-modal-section">
            <h3 className="teacher-section-heading">Lịch sử thanh toán</h3>
            {student.payments && student.payments.length > 0 ? (
              <ul className="teacher-modal-list teacher-payment-list">
                {student.payments.map((payment) => (
                  <li key={payment.id} className="teacher-payment-item">
                    <p>
                      <strong className="teacher-info-label">Ngày:</strong>{" "}
                      {new Date(payment.date).toLocaleDateString()}
                    </p>
                    <p>
                      <strong className="teacher-info-label">Số tiền:</strong>{" "}
                      {payment.amount.toLocaleString()} VNĐ
                    </p>
                    <p>
                      <strong className="teacher-info-label">
                        Phương thức:
                      </strong>{" "}
                      {payment.method}
                    </p>
                    {/* Removed course name: <p><strong>Khóa học:</strong> {payment.enrollment?.course?.name || "N/A"}</p> */}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="teacher-no-data-message">
                Chưa có lịch sử thanh toán.
              </p>
            )}
          </div>

          {/* Removed Comments Section entirely */}
        </div>
      </div>
    </div>
  );
};

export default StudentsListForTeacher;
