import React, { useEffect, useState } from "react";
// Ensure apiFetch is correctly imported from your utils
import { apiFetch } from "../../../utils/api";
import "./StudentsListForTeacher.css"; // We will update this CSS file
import { X } from "lucide-react";
import "@fortawesome/fontawesome-free/css/all.min.css"; // Import Font Awesome for icons

const BASE_IMAGE_URL = "http://localhost:8080/uploads/";

// Component HeroSection
const TeacherHeroSection = () => {
  return (
    <section className="teacher-students-hero">
      <div className="teacher-hero-content">
        <h1 className="teacher-hero-title">
          <i className="fas fa-user-graduate"></i> Quản Lý Học Sinh
        </h1>
        <p className="teacher-hero-description">
          Dễ dàng xem và quản lý tất cả học viên đã đăng ký các khóa học của
          bạn. Theo dõi tiến độ và tương tác hiệu quả.
        </p>
        <button className="teacher-hero-cta">
          <i className="fas fa-search"></i> Khám phá Học viên
        </button>
      </div>
      <div className="teacher-hero-image">
        {/* The background image is set via CSS now */}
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
    setIsModalOpen(true); // Đảm bảo mở modal
  };

  const closeModal = () => {
    setIsModalOpen(false); // Đảm bảo đóng modal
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
            Bạn chưa có học sinh nào đã đăng ký hoặc hoàn thành khóa học của
            bạn.
          </p>
        ) : (
          <div className="teacher-students-grid">
            {students.map((student) => (
              <div key={student.id} className="teacher-student-card">
                <img
                  src={
                    student.avatar
                      ? `${BASE_IMAGE_URL}${student.avatar}`
                      : "https://via.placeholder.com/120" // Updated placeholder size
                  }
                  alt={student.name || "Học viên"}
                  className="teacher-student-avatar"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = "https://via.placeholder.com/120"; // Fallback image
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
                    <i className="fas fa-info-circle"></i> Xem chi tiết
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
          isModalOpen={isModalOpen} // Truyền prop isModalOpen vào modal
        />
      )}
    </div>
  );
};

// Component Modal xem chi tiết học viên
const TeacherStudentDetailModal = ({ student, onClose, isModalOpen }) => {
  // Nhận prop isModalOpen
  const [boughtCourses, setBoughtCourses] = useState([]);
  const [coursesLoading, setCoursesLoading] = useState(true);
  const [coursesError, setCoursesError] = useState(null);

  useEffect(() => {
    const fetchBoughtCourses = async () => {
      if (!student || !student.id) return;

      try {
        setCoursesLoading(true);
        setCoursesError(null);
        // Assuming this API returns courses specific to this teacher for this student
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
  }, [student]);

  return (
    <div
      className={`teacher-modal-overlay ${isModalOpen ? "active" : ""}`} // Thêm class active dựa vào isModalOpen
      onClick={onClose}
    >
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
            <h3 className="teacher-section-heading">
              <i className="fas fa-id-card-alt"></i> Thông tin cá nhân
            </h3>
            <p className="teacher-info-item">
              <strong className="teacher-info-label">Ngày sinh:</strong>{" "}
              {student.birthday
                ? new Date(student.birthday).toLocaleDateString("vi-VN")
                : "N/A"}
            </p>
            <p className="teacher-info-item">
              <strong className="teacher-info-label">Điện thoại:</strong>{" "}
              {student.phone || "N/A"}
            </p>
          </div>

          <div className="teacher-modal-section">
            <h3 className="teacher-section-heading">
              <i className="fas fa-book-open"></i> Khóa học đã mua của bạn
            </h3>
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
                        Giá: {course.price.toLocaleString("vi-VN")} VNĐ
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
            <h3 className="teacher-section-heading">
              <i className="fas fa-money-check-alt"></i> Lịch sử thanh toán
            </h3>
            {student.payments && student.payments.length > 0 ? (
              <ul className="teacher-modal-list teacher-payment-list">
                {student.payments.map((payment) => (
                  <li key={payment.id} className="teacher-payment-item">
                    <p>
                      <strong className="teacher-info-label">Ngày:</strong>{" "}
                      {new Date(payment.date).toLocaleDateString("vi-VN")}
                    </p>
                    <p>
                      <strong className="teacher-info-label">Số tiền:</strong>{" "}
                      {payment.amount.toLocaleString("vi-VN")} VNĐ
                    </p>
                    <p>
                      <strong className="teacher-info-label">
                        Phương thức:
                      </strong>{" "}
                      {payment.method}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="teacher-no-data-message">
                Chưa có lịch sử thanh toán.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentsListForTeacher;
