import React, { useEffect, useState } from "react";
import { apiFetch } from "../../../utils/api";
import "./StudentsListForTeacher.css";
import DefaultAvatar from "../../../assets/default-avatar.png";
import { X } from "lucide-react"; // Import icon X cho nút đóng modal

// Đặt BASE_IMAGE_URL của bạn ở đây. Ví dụ:
// Nếu ảnh của bạn nằm ở http://localhost:8080/uploads/images/1761069900531_images.jpg
// thì BASE_IMAGE_URL sẽ là 'http://localhost:8080/uploads/images/'
const BASE_IMAGE_URL = "http://localhost:8080/uploads/"; // Điều chỉnh đường dẫn này theo server của bạn

// Component HeroSection (giữ nguyên)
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
  const [selectedStudent, setSelectedStudent] = useState(null); // State cho học viên được chọn
  const [isModalOpen, setIsModalOpen] = useState(false); // State để mở/đóng modal

  useEffect(() => {
    const fetchStudents = async () => {
      try {
        setLoading(true);
        // Đảm bảo API trả về dữ liệu Users hoặc Student DTO đã được làm sạch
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
      <div className="students-container">Đang tải danh sách học sinh...</div>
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
            Bạn chưa có học sinh nào hoàn thành khóa học.
          </p>
        ) : (
          <div className="students-grid">
            {students.map((student) => (
              <div key={student.id} className="student-card">
                <img
                  src={
                    student.avatar
                      ? `${BASE_IMAGE_URL}${student.avatar}`
                      : DefaultAvatar
                  }
                  alt={student.name || "Học viên"}
                  className="student-avatar"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = DefaultAvatar;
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

      {/* Student Detail Modal */}
      {isModalOpen && selectedStudent && (
        <StudentDetailModal student={selectedStudent} onClose={closeModal} />
      )}
    </div>
  );
};

// Component Modal xem chi tiết học viên
const StudentDetailModal = ({ student, onClose }) => {
  // Để hiển thị các khóa học đã mua, lịch sử thanh toán, bình luận,
  // bạn cần đảm bảo API /teacher/students trả về các trường này
  // hoặc bạn sẽ phải gọi thêm API khác để lấy chi tiết cho từng học viên.
  // Dựa trên JSON bạn cung cấp, các trường 'comments', 'payments' đã có sẵn.

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        {" "}
        {/* Ngăn chặn đóng modal khi click vào nội dung */}
        <button className="modal-close-button" onClick={onClose}>
          <X size={24} />
        </button>
        <div className="modal-header">
          <img
            src={
              student.avatar
                ? `${BASE_IMAGE_URL}${student.avatar}`
                : DefaultAvatar
            }
            alt={student.name || "Học viên"}
            className="modal-avatar"
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = DefaultAvatar;
            }}
          />
          <h2 className="modal-title">{student.name}</h2>
          <p className="modal-subtitle">{student.email}</p>
        </div>
        <div className="modal-body">
          <div className="modal-section">
            <h3>Thông tin cá nhân</h3>
            <p>
              <strong>Ngày sinh:</strong> {student.birthday || "N/A"}
            </p>
            <p>
              <strong>Điện thoại:</strong> {student.phone || "N/A"}
            </p>
            {/* Thêm các thông tin khác nếu có */}
          </div>

          <div className="modal-section">
            <h3>Khóa học đã đăng ký</h3>
            {/* Giả sử 'payments' có trường 'enrollment' chứa thông tin khóa học */}
            {/* Hoặc API của bạn nên trả về một danh sách các 'enrollments' với chi tiết khóa học */}
            {student.payments && student.payments.length > 0 ? (
              <ul className="modal-list">
                {/* Cần truy cập vào chi tiết khóa học thông qua enrollment.user.enrollment.course.title nếu cấu trúc lồng sâu */}
                {/* Tối ưu hơn, backend nên cung cấp trực tiếp danh sách các khóa học đã đăng ký */}
                {student.payments.map((payment, index) => (
                  <li key={payment.id || index}>
                    Khóa học: {payment.enrollment?.course?.title || "Không rõ"}{" "}
                    - Thanh toán: {payment.amount.toLocaleString()} VNĐ
                  </li>
                ))}
              </ul>
            ) : (
              <p>Chưa đăng ký khóa học nào.</p>
            )}
          </div>

          <div className="modal-section">
            <h3>Lịch sử thanh toán</h3>
            {student.payments && student.payments.length > 0 ? (
              <ul className="modal-list">
                {student.payments.map((payment) => (
                  <li key={payment.id}>
                    Ngày: {new Date(payment.date).toLocaleDateString()} - Số
                    tiền: {payment.amount.toLocaleString()} VNĐ - Phương thức:{" "}
                    {payment.method}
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
              <ul className="modal-list">
                {student.comments.map((comment) => (
                  <li key={comment.id}>
                    "{comment.content}" (Đánh giá: {comment.rating}/5) - Ngày:{" "}
                    {new Date(comment.date).toLocaleDateString()}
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
