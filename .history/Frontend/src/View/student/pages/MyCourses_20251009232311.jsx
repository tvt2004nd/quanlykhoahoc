import React from "react";
import StudentSidebar from "../components/StudentSidebar";

export default function MyCourses() {
  // Logic fetch các khóa học đã đăng ký từ API (dùng Enrollments)
  const myEnrollments = [
    { id: 101, courseName: "Lập trình C# nâng cao", date: "2024-05-01" },
    { id: 102, courseName: "Thiết kế UI/UX cơ bản", date: "2024-06-15" },
  ];

  return (
    <div className="student-content-with-sidebar">
      <StudentSidebar />
      <div className="main-content-area-profile">
        <h1 className="page-title">🎓 Khóa học của tôi</h1>
        <p>Đây là danh sách các khóa học bạn đã đăng ký và đang theo học.</p>

        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Tên khóa học</th>
              <th>Ngày đăng ký</th>
              <th>Tiến độ</th>
            </tr>
          </thead>
          <tbody>
            {myEnrollments.map((item) => (
              <tr key={item.id}>
                <td>{item.id}</td>
                <td>{item.courseName}</td>
                <td>{item.date}</td>
                <td>
                  <progress value="50" max="100">
                    50%
                  </progress>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
