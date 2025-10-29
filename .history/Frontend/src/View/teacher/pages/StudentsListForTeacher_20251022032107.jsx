import React, { useEffect, useState } from "react";
import { apiFetch } from "../../../utils/api"; // Đường dẫn có thể khác tùy cấu trúc của bạn
import "./StudentsListForTeacher.css";
import DefaultAvatar from "../../../assets/default-avatar.png"; // Đảm bảo đường dẫn đúng

// Component HeroSection - KHÔNG EXPORT DEFAULT TẠI ĐÂY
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

// Component chính - Phải có EXPORT DEFAULT TẠI ĐÂY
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
      <HeroSection /> {/* Sử dụng HeroSection ở đây */}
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
                  src={student.avatarUrl || DefaultAvatar}
                  alt={student.fullName || student.username}
                  className="student-avatar"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = DefaultAvatar;
                  }}
                />
                <div className="student-info">
                  <h3 className="student-name">
                    {student.fullName || student.username}
                  </h3>
                  <p className="student-email">{student.email}</p>
                  {student.phone && (
                    <p className="student-phone">Điện thoại: {student.phone}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default StudentsListForTeacher; // CHỈ CÓ MỘT EXPORT DEFAULT TẠI ĐÂY
