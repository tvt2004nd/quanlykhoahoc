import React, { useState } from "react";
import { useParams } from "react-router-dom";

export default function CourseDetail() {
  const { courseId } = useParams();

  // Dữ liệu giả định (Tạm thời)
  const [course, setCourse] = useState({
    name: "Lập trình React chuyên sâu",
    teacher: "Giảng viên Xuân",
    description:
      "Khóa học đi sâu vào State Management, Hooks tùy chỉnh, và tối ưu hiệu suất ứng dụng React quy mô lớn.",
    price: 990000,
    rating: 4.8,
    lessons: [
      { id: 1, title: "Giới thiệu & Cài đặt môi trường" },
      { id: 2, title: "Hooks nâng cao: useReducer, useContext" },
      { id: 3, title: "Tối ưu hóa hiệu suất với useMemo, useCallback" },
    ],
    comments: [
      { id: 1, user: "Minh A", content: "Khóa học rất chi tiết!", rating: 5 },
      { id: 2, user: "Tâm B", content: "Phần Hooks quá hay.", rating: 4 },
    ],
  });

  const handleEnroll = () => {
    // Logic thêm khóa học vào Giỏ hàng hoặc gọi API đăng ký/thanh toán ngay
    alert(`Đã thêm khóa học "${course.name}" vào giỏ hàng!`);
  };

  return (
    <div className="course-detail-page">
      <h1 className="page-title">{course.name}</h1>
      <p className="course-teacher">
        Giáo viên: **{course.teacher}** | Đánh giá: {course.rating} ⭐
      </p>

      <div className="course-main-section">
        {/* Nội dung và Bài học */}
        <div className="course-info">
          <h2>Mô tả Khóa học</h2>
          <p>{course.description}</p>

          <h2 style={{ marginTop: "30px" }}>
            Nội dung Khóa học ({course.lessons.length} bài)
          </h2>
          <ul className="lesson-list">
            {course.lessons.map((lesson) => (
              <li key={lesson.id} className="lesson-item">
                {lesson.title}
              </li>
            ))}
          </ul>
        </div>

        {/* Khu vực Mua khóa học (Sticky Sidebar) */}
        <div className="course-action-card">
          <div className="price-box">
            <span>Giá Khóa học:</span>
            <span className="price-value">
              {course.price.toLocaleString()} VND
            </span>
          </div>
          <button
            onClick={handleEnroll}
            className="modern-action-btn"
            style={{ backgroundColor: "#28a745" }}
          >
            Đăng ký ngay
          </button>
          <button
            onClick={handleEnroll}
            className="modern-action-btn"
            style={{ backgroundColor: "#007bff" }}
          >
            Thêm vào Giỏ hàng
          </button>
        </div>
      </div>

      {/* Bình luận và Đánh giá */}
      <div className="course-comments-section" style={{ marginTop: "40px" }}>
        <h2>Nhận xét ({course.comments.length})</h2>
        {course.comments.map((comment) => (
          <div key={comment.id} className="comment-item">
            <strong>{comment.user}</strong> ({comment.rating} ⭐):
            <p>{comment.content}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
