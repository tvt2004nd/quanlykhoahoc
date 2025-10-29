import React, { useEffect, useState } from "react";
import { apiFetch } from "../../../utils/api.js"; // Đảm bảo đường dẫn đúng
import "./StudentsListForTeacher.css"; // File CSS sẽ tạo ở bước sau
import DefaultAvatar from "../../assets/default-avatar.png"; // Tạo hoặc tìm một ảnh avatar mặc định

const StudentsListForTeacher = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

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
      <HeroSection /> {/* Thêm Hero Section */}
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
                  src={student.avatarUrl || DefaultAvatar} // Sử dụng avatarUrl từ backend hoặc ảnh mặc định
                  alt={student.fullName || student.username}
                  className="student-avatar"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = DefaultAvatar;
                  }} // Fallback nếu ảnh lỗi
                />
                <div className="student-info">
                  <h3 className="student-name">
                    {student.fullName || student.username}
                  </h3>
                  <p className="student-email">{student.email}</p>
                  {/* Thêm các thông tin khác nếu có */}
                  {student.phone && (
                    <p className="student-phone">Điện thoại: {student.phone}</p>
                  )}
                  {/* Bạn có thể thêm nút "Xem chi tiết" để mở modal hoặc chuyển sang trang chi tiết học sinh nếu cần */}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// Component HeroSection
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

export default StudentsListForTeacher;
