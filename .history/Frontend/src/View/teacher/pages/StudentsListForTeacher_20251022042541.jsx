import React, { useEffect, useState } from "react";
import { apiFetch } from "../../../utils/api";
import "./StudentsListForTeacher.css";
import { X } from "lucide-react";

const BASE_IMAGE_URL = "http://localhost:8080/uploads/";

const HeroSection = () => {
  return (
    <section className="teacher-students-hero">
      <div className="hero-overlay"></div>
      <div className="hero-content">
        <h1>Quản Lý Học Sinh</h1>
        <p>
          Nơi bạn có thể xem và quản lý tất cả học sinh đã đăng ký khóa học của
          mình.
        </p>
        <button className="hero-cta">Khám phá ngay</button>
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
        const data = await apiFetch("/teacher/students"); // This API should list all students who have enrolled in *any* course by the teacher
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
      <div className="students-container loading-message">
        Đang tải danh sách học sinh...
      </div>
    );
  }

  if (error) {
    return <div className="students-container error-message">Lỗi: {error}</div>;
  }

  return (
    <div className="students-list-page">
      <HeroSection />

      <div className="students-list-content">
        <h2 className="section-title">Học Sinh Của Bạn</h2>

        {students.length === 0 ? (
          <p className="no-students-message">
            Bạn chưa có học sinh nào đã hoàn thành khóa học của bạn.
          </p>
        ) : (
          <div className="students-grid">
            {students.map((student) => (
              <div key={student.id} className="student-card">
                <img
                  src={
                    student.avatar ? `${BASE_IMAGE_URL}${student.avatar}` : ""
                  }
                  alt={student.name || "Học viên"}
                  className="student-avatar"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = "https://via.placeholder.com/150"; // Fallback image
                  }}
                />
                <div className="student-info">
                  <h3 className="student-name">{student.name}</h3>
                  <p className="student-email">{student.email}</p>
                  {student.phone && (
                    <p className="student-phone">SĐT: {student.phone}</p>
                  )}
                  <button
                    className="detail-button"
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
        <StudentDetailModal student={selectedStudent} onClose={closeModal} />
      )}
    </div>
  );
};

const StudentDetailModal = ({ student, onClose }) => {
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
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close-button" onClick={onClose}>
          <X size={24} />
        </button>
        <div className="modal-header">
          <img
            src={
              student.avatar
                ? `${BASE_IMAGE_URL}${student.avatar}`
                : "https://via.placeholder.com/100" // Fallback avatar for modal
            }
            alt={student.name || "Học viên"}
            className="modal-avatar"
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = "https://via.placeholder.com/100";
            }}
          />
          <h2 className="modal-title">{student.name}</h2>
          <p className="modal-subtitle">{student.email}</p>
        </div>
        <div className="modal-body">
          <div className="modal-section">
            <h3>Thông tin cá nhân</h3>
            <p>
              <strong>Ngày sinh:</strong>{" "}
              {student.birthday
                ? new Date(student.birthday).toLocaleDateString()
                : "N/A"}
            </p>
            <p>
              <strong>Điện thoại:</strong> {student.phone || "N/A"}
            </p>
          </div>

          <div className="modal-section">
            <h3>Khóa học đã mua của bạn</h3>
            {coursesLoading ? (
              <p>Đang tải khóa học...</p>
            ) : coursesError ? (
              <p className="error-message">{coursesError}</p>
            ) : boughtCourses.length > 0 ? (
              <ul className="modal-list course-list">
                {boughtCourses.map((course) => (
                  <li key={course.id} className="course-item">
                    <img
                      src={
                        course.image
                          ? `${BASE_IMAGE_URL}${course.image}`
                          : "https://via.placeholder.com/50x30"
                      }
                      alt={course.name}
                      className="course-image"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = "https://via.placeholder.com/50x30";
                      }}
                    />
                    <div className="course-info">
                      <p className="course-name">
                        <strong>{course.name}</strong>
                      </p>
                      <p className="course-price">
                        Giá: {course.price.toLocaleString()} VNĐ
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p>Học viên này chưa mua khóa học nào của bạn.</p>
            )}
          </div>

          <div className="modal-section">
            <h3>Lịch sử thanh toán</h3>
            {student.payments && student.payments.length > 0 ? (
              <ul className="modal-list payment-list">
                {student.payments.map((payment) => (
                  <li key={payment.id} className="payment-item">
                    <p>
                      <strong>Ngày:</strong>{" "}
                      {new Date(payment.date).toLocaleDateString()}
                    </p>
                    <p>
                      <strong>Số tiền:</strong>{" "}
                      {payment.amount.toLocaleString()} VNĐ
                    </p>
                    <p>
                      <strong>Phương thức:</strong> {payment.method}
                    </p>
                    <p>
                      <strong>Khóa học:</strong>{" "}
                      {payment.enrollment?.course?.name || "N/A"}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <p>Chưa có lịch sử thanh toán.</p>
            )}
          </div>

          <div className="modal-section">
            <h3>Bình luận</h3>
            {student.comments && student.comments.length > 0 ? (
              <ul className="modal-list comment-list">
                {student.comments.map((comment) => (
                  <li key={comment.id} className="comment-item">
                    <p className="comment-content">"{comment.content}"</p>
                    <p className="comment-rating">
                      Đánh giá: {comment.rating}/5
                    </p>
                    <p className="comment-date">
                      Ngày: {new Date(comment.date).toLocaleDateString()}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <p>Chưa có bình luận nào.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentsListForTeacher;
