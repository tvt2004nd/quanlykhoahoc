import React, { useState, useEffect } from "react";
import { apiFetch } from "../../../utils/api.js"; // Đảm bảo đường dẫn đúng đến file api.js
import "./Students.css"; // File CSS mới cho trang Students

function Students() {
  const [students, setStudents] = useState([]);
  const [filteredStudents, setFilteredStudents] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStudent, setSelectedStudent] = useState(null); // Để hiển thị chi tiết sinh viên
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Constants for pagination (optional, but good practice for large datasets)
  const [currentPage, setCurrentPage] = useState(1);
  const [studentsPerPage] = useState(10); // Number of students per page

  useEffect(() => {
    fetchStudents();
  }, []);

  useEffect(() => {
    // Lọc danh sách sinh viên khi searchTerm hoặc students thay đổi
    const lowercasedSearchTerm = searchTerm.toLowerCase();
    const results = students.filter(
      (student) =>
        student.name.toLowerCase().includes(lowercasedSearchTerm) ||
        student.email.toLowerCase().includes(lowercasedSearchTerm) ||
        student.phone.toLowerCase().includes(lowercasedSearchTerm)
    );
    setFilteredStudents(results);
    setCurrentPage(1); // Reset to first page on search
  }, [searchTerm, students]);

  const fetchStudents = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiFetch("/admin/users/students");
      setStudents(data);
    } catch (err) {
      console.error("Failed to fetch students:", err);
      setError("Không thể tải danh sách sinh viên. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteStudent = async (id) => {
    if (window.confirm("Bạn có chắc chắn muốn xóa sinh viên này không?")) {
      try {
        await apiFetch(`/admin/user/${id}`, { method: "DELETE" });
        alert("Xóa sinh viên thành công!");
        fetchStudents(); // Tải lại danh sách sau khi xóa
      } catch (err) {
        console.error("Failed to delete student:", err);
        alert("Có lỗi xảy ra khi xóa sinh viên: " + err.message);
      }
    }
  };

  const handleViewDetails = async (id) => {
    setLoading(true);
    setError(null);
    try {
      const studentDetail = await apiFetch(`/admin/user/detail/${id}`);
      setSelectedStudent(studentDetail);
      setShowDetailModal(true);
    } catch (err) {
      console.error("Failed to fetch student details:", err);
      setError("Không thể tải chi tiết sinh viên. Vui lòng thử lại.");
      alert("Có lỗi xảy ra khi xem chi tiết sinh viên: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCloseDetailModal = () => {
    setShowDetailModal(false);
    setSelectedStudent(null);
  };

  // Logic for pagination
  const indexOfLastStudent = currentPage * studentsPerPage;
  const indexOfFirstStudent = indexOfLastStudent - studentsPerPage;
  const currentStudents = filteredStudents.slice(
    indexOfFirstStudent,
    indexOfLastStudent
  );

  const totalPages = Math.ceil(filteredStudents.length / studentsPerPage);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  return (
    <div className="admin-page student-management">
      <h1>Quản lý Sinh viên</h1>

      <div className="search-bar">
        <input
          type="text"
          placeholder="Tìm kiếm theo tên, email hoặc số điện thoại..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {loading && (
        <p className="loading-message">Đang tải danh sách sinh viên...</p>
      )}
      {error && <p className="error-message">{error}</p>}

      {!loading && !error && (
        <>
          <table className="student-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Ảnh đại diện</th>
                <th>Tên</th>
                <th>Email</th>
                <th>Số điện thoại</th>
                <th>Hành động</th>
              </tr>
            </thead>
            <tbody>
              {currentStudents.length === 0 ? (
                <tr>
                  <td colSpan="6" className="no-data">
                    Không tìm thấy sinh viên nào.
                  </td>
                </tr>
              ) : (
                currentStudents.map((student) => (
                  <tr key={student.id}>
                    <td>{student.id}</td>
                    <td className="student-avatar-cell">
                      {student.avatar ? (
                        <img
                          src={student.avatar}
                          alt={student.name}
                          className="student-avatar"
                        />
                      ) : (
                        <div className="no-avatar">
                          {/* 
 Thay thế bằng icon hoặc placeholder nếu không có avatar
 Ví dụ: 
 <i class="fas fa-user-circle"></i> 
  */}
                        </div>
                      )}
                    </td>
                    <td>{student.name}</td>
                    <td>{student.email}</td>
                    <td>{student.phone}</td>
                    <td>
                      <button
                        className="btn btn-detail"
                        onClick={() => handleViewDetails(student.id)}
                      >
                        Chi tiết
                      </button>
                      <button
                        className="btn btn-delete"
                        onClick={() => handleDeleteStudent(student.id)}
                      >
                        Xóa
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>

          {/* Pagination Controls */}
          {filteredStudents.length > studentsPerPage && (
            <div className="pagination">
              {[...Array(totalPages)].map((_, index) => (
                <button
                  key={index + 1}
                  onClick={() => paginate(index + 1)}
                  className={`page-item ${
                    currentPage === index + 1 ? "active" : ""
                  }`}
                >
                  {index + 1}
                </button>
              ))}
            </div>
          )}
        </>
      )}

      {/* Student Detail Modal */}
      {showDetailModal && selectedStudent && (
        <div className="modal-overlay">
          <div className="modal-content student-detail-modal">
            <h2>Chi tiết Sinh viên</h2>
            <div className="detail-header">
              {selectedStudent.avatar ? (
                <img
                  src={selectedStudent.avatar}
                  alt={selectedStudent.name}
                  className="detail-avatar"
                />
              ) : (
                <div className="no-avatar detail-avatar">
                  {/* <i class="fas fa-user-circle fa-5x"></i> */}
                </div>
              )}
              <h3>{selectedStudent.name}</h3>
            </div>
            <div className="detail-item">
              <strong>ID:</strong> {selectedStudent.id}
            </div>
            <div className="detail-item">
              <strong>Email:</strong> {selectedStudent.email}
            </div>
            <div className="detail-item">
              <strong>Số điện thoại:</strong> {selectedStudent.phone}
            </div>
            <div className="detail-item">
              <strong>Ngày sinh:</strong>{" "}
              {selectedStudent.birthday
                ? new Date(selectedStudent.birthday).toLocaleDateString()
                : "N/A"}
            </div>
            {/* Thêm các thông tin khác nếu cần */}
            <div className="detail-item">
              <strong>Vai trò:</strong>{" "}
              {selectedStudent.userRoles && selectedStudent.userRoles.length > 0
                ? selectedStudent.userRoles
                    .map((role) => role.role.name.replace("ROLE_", ""))
                    .join(", ")
                : "Không có"}
            </div>
            <button className="btn btn-close" onClick={handleCloseDetailModal}>
              Đóng
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Students;
