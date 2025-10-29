import React from "react";
import { useNavigate } from "react-router-dom";

export default function MyCourses() {
  const navigate = useNavigate();
  // Logic fetch danh sách khóa học của giáo viên (Courses.teacherId = currentUserId)
  const courses = [
    { id: 1, name: "React từ A-Z", status: "Active", students: 75 },
    {
      id: 2,
      name: "Database Design cho người mới",
      status: "Draft",
      students: 0,
    },
  ];

  return (
    <div>
      <h1 className="page-title">📚 Quản lý Khóa học</h1>
      <button
        className="modern-action-btn"
        onClick={() => navigate("/teacher/courses/new")} // Dùng path mới
        style={{ marginBottom: "20px", backgroundColor: "#007bff" }}
      >
        ➕ Tạo Khóa học Mới
      </button>

      <table
        className="data-table"
        style={{ width: "100%", borderCollapse: "collapse" }}
      >
        {/* ... (phần bảng giữ nguyên) ... */}
        <tbody>
          {courses.map((course) => (
            <tr key={course.id} style={{ borderBottom: "1px solid #ddd" }}>
              <td>{course.id}</td>
              <td>{course.name}</td>
              <td>
                <span
                  style={{
                    color: course.status === "Active" ? "green" : "orange",
                  }}
                >
                  {course.status}
                </span>
              </td>
              <td>{course.students}</td>
              <td>
                <button
                  onClick={() => navigate(`/teacher/courses/edit/${course.id}`)}
                >
                  Sửa
                </button>
                <button
                  onClick={() =>
                    navigate(`/teacher/courses/${course.id}/lessons`)
                  }
                  style={{ marginLeft: "10px" }}
                >
                  Bài học
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
