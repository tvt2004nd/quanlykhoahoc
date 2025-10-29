import React, { useEffect, useState } from "react";
import { apiFetch } from "../../../utils/api";
import { FaSearch } from "react-icons/fa";
import "./Students.css"; // Sử dụng file CSS này hoặc file CSS tương tự như Teachers.css

// Xóa hàm formatDateForInput vì nó không còn được sử dụng
// const formatDateForInput = (dateString) => {
//   if (!dateString) return "";
//   const date = new Date(dateString);
//   if (isNaN(date.getTime())) return "";
//   return date.toISOString().split("T")[0];
// };

const formatDisplayDate = (dateString) => {
  if (!dateString) return "Chưa cập nhật";
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return "Chưa cập nhật";
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();
  return `${day}-${month}-${year}`;
};

function Students() {
  // State
  const [students, setStudents] = useState([]);
  const [filteredStudents, setFilteredStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  const [showDetailModal, setShowDetailModal] = useState(false); // Dùng cho modal xem chi tiết
  const [studentDetail, setStudentDetail] = useState(null);
  const [studentCourses, setStudentCourses] = useState([]);
  const [studentPayments, setStudentPayments] = useState([]);
  const [detailLoading, setDetailLoading] = useState(false);

  // Fetch all students
  const fetchStudents = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await apiFetch("/admin/users/students");
      setStudents(data || []);
      setFilteredStudents(data || []);
    } catch (err) {
      console.error("❌ Lỗi tải danh sách học viên:", err);
      setError("Không thể tải danh sách học viên. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  // Search logic
  useEffect(() => {
    const lowerSearch = searchTerm.toLowerCase();
    const filtered = students.filter(
      (u) =>
        u.name?.toLowerCase().includes(lowerSearch) ||
        u.email?.toLowerCase().includes(lowerSearch) ||
        u.phone?.toLowerCase().includes(lowerSearch)
    );
    setFilteredStudents(filtered);
  }, [searchTerm, students]);

  // Delete student
  const handleDelete = async (userId) => {
    if (!window.confirm("Bạn có chắc muốn xóa học viên này không?")) return;
    setLoading(true);
    try {
      await apiFetch(`/admin/user/${userId}`, { method: "DELETE" });
      alert("✅ Đã xóa học viên thành công!");
      fetchStudents();
    } catch (err) {
      console.error("❌ Lỗi khi xóa học viên:", err);
      alert("❌ Lỗi: " + (err.message || "Không thể xóa học viên."));
    } finally {
      setLoading(false);
    }
  };

  // View student details
  const handleView = async (user) => {
    setShowDetailModal(true);
    setDetailLoading(true);
    setStudentDetail(null);
    setStudentCourses([]);
    setStudentPayments([]);

    try {
      const userDetail = await apiFetch(`/admin/user/detail/${user.id}`);
      const courses = await apiFetch(`/admin/courses/student/${user.id}`);
      const payments = await apiFetch(`/admin/payment/payments/${user.id}`);

      setStudentDetail(userDetail);
      setStudentCourses(courses);
      setStudentPayments(payments);
    } catch (e) {
      console.error("Lỗi khi lấy chi tiết học viên:", e);
      alert("Lỗi khi lấy chi tiết học viên.");
    } finally {
      setDetailLoading(false);
    }
  };

  if (loading && !showDetailModal)
    return <p className="admin-students-page">Đang tải dữ liệu...</p>;
  if (error && !showDetailModal)
    return (
      <p className="admin-students-page" style={{ color: "red" }}>
        {error}
      </p>
    );

  return (
    <div className="admin-students-page">
      <h2>Quản lý Học viên</h2>

      {/* 🔍 Thanh tìm kiếm */}
      <div className="admin-search-bar">
        <FaSearch className="admin-search-icon" />
        <input
          type="text"
          placeholder="Tìm kiếm theo tên, email hoặc số điện thoại..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* Modal xem chi tiết học viên */}
      {showDetailModal && (
        <div className="admin-alert-form-overlay">
          <div className="admin-alert-form admin-detail-modal">
            <h3>Thông tin học viên</h3>
            {detailLoading ? (
              <p>Đang tải chi tiết...</p>
            ) : studentDetail ? (
              <div>
                <div className="student-detail-header">
                  <img
                    src={
                      studentDetail.avatar
                        ? studentDetail.avatar.startsWith("http")
                          ? studentDetail.avatar
                          : `http://localhost:8080/uploads/${studentDetail.avatar}`
                        : "https://via.placeholder.com/100?text=No+Avatar"
                    }
                    alt="avatar"
                    className="student-detail-avatar"
                  />
                  <div>
                    <p>
                      <b>Họ tên:</b> {studentDetail.name}
                    </p>
                    <p>
                      <b>Email:</b> {studentDetail.email}
                    </p>
                    <p>
                      <b>Số điện thoại:</b>{" "}
                      {studentDetail.phone || "Chưa cập nhật"}
                    </p>
                    <p>
                      <b>Ngày sinh:</b>{" "}
                      {formatDisplayDate(studentDetail.birthday)}
                    </p>
                  </div>
                </div>

                <div className="student-detail-section">
                  <h4>Khóa học đã mua:</h4>
                  {studentCourses && studentCourses.length > 0 ? (
                    <ul className="detail-list">
                      {studentCourses.map((course) => (
                        <li key={course.id}>
                          <span className="course-tag">{course.name}</span> -
                          Giá:{" "}
                          <b>
                            {course.price?.toLocaleString("vi-VN", {
                              style: "currency",
                              currency: "VND",
                            })}
                          </b>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p>Chưa mua khóa học nào.</p>
                  )}
                </div>

                <div className="student-detail-section">
                  <h4>Lịch sử thanh toán:</h4>
                  {studentPayments && studentPayments.length > 0 ? (
                    <ul className="detail-list">
                      {studentPayments.map((pay, index) => (
                        <li key={index}>
                          <span>
                            <b>Ngày:</b>{" "}
                            {pay.date
                              ? new Date(pay.date).toLocaleDateString("vi-VN")
                              : "N/A"}
                            {" | "}
                            <b>Số tiền:</b>{" "}
                            {pay.amount?.toLocaleString("vi-VN", {
                              style: "currency",
                              currency: "VND",
                            })}
                            {" | "}
                            <b>PTTT:</b> {pay.method}
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p>Chưa có thanh toán nào.</p>
                  )}
                </div>
                <div className="admin-form-buttons">
                  <button
                    type="button"
                    className="admin-btn admin-btn-secondary"
                    onClick={() => setShowDetailModal(false)}
                  >
                    Đóng
                  </button>
                </div>
              </div>
            ) : (
              <p>Không thể tải thông tin chi tiết.</p>
            )}
          </div>
        </div>
      )}

      {/* Bảng học viên */}
      <table className="admin-teacher-table">
        <thead>
          <tr>
            <th>Họ tên</th>
            <th>Email</th>
            <th>Điện thoại</th>
            <th>Ngày sinh</th>
            <th>Ảnh</th>
            <th>Hành động</th>
          </tr>
        </thead>
        <tbody>
          {filteredStudents.length > 0 ? (
            filteredStudents.map((s) => (
              <tr key={s.id}>
                <td>{s.name}</td>
                <td>{s.email}</td>
                <td>{s.phone || "Chưa cập nhật"}</td>
                <td>{formatDisplayDate(s.birthday)}</td>
                <td>
                  {s.avatar ? (
                    <img
                      src={
                        s.avatar.startsWith("http")
                          ? s.avatar
                          : `http://localhost:8080/uploads/${s.avatar}`
                      }
                      alt="avatar"
                      className="admin-teacher-avatar"
                    />
                  ) : (
                    "👤"
                  )}
                </td>
                <td>
                  <button
                    className="admin-btn admin-btn-info"
                    onClick={() => handleView(s)}
                  >
                    👁️ Xem
                  </button>
                  <button
                    className="admin-btn admin-btn-danger"
                    onClick={() => handleDelete(s.id)}
                  >
                    🗑️ Xóa
                  </button>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="6" style={{ textAlign: "center" }}>
                Không tìm thấy học viên nào.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export default Students;
