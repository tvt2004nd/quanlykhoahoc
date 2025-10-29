import React from "react";

export default function HomePage() {
  // Logic fetch list khóa học từ API
  const courses = [
    { id: 1, name: "React từ cơ bản", teacher: "GV A", price: 500000 },
    { id: 2, name: "Database Design", teacher: "GV B", price: 800000 },
  ];

  return (
    <div>
      <h1 className="page-title">Khám phá các Khóa học</h1>
      <p>Tìm kiếm khóa học phù hợp với bạn.</p>

      <div className="course-list-grid">
        {courses.map((course) => (
          <div key={course.id} className="course-card">
            <h3>{course.name}</h3>
            <p>Giáo viên: {course.teacher}</p>
            <p>Giá: {course.price.toLocaleString()} VND</p>
            <button>Xem chi tiết</button>
            <button>Thêm vào Giỏ hàng</button>
          </div>
        ))}
      </div>
    </div>
  );
}
