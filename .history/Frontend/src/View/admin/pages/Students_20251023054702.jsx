import React, { useState, useEffect } from "react";
import { apiFetch } from "../../../utils/api.js";
import "./Students.css";

// Component Modal riêng biệt để xem chi tiết sinh viên
const StudentDetailModal = ({ student, onClose, error, loading }) => {
  // Lấy thêm trạng thái error và loading để hiển thị bên trong modal
  if (!student && !loading && !error) return null; // Không hiển thị modal nếu không có student và không còn loading/error

  return (
    <div className="modal-overlay">
      <div className="modal-content student-detail-modal">
        <button className="modal-close-button" onClick={onClose}>
          &times;
        </button>
        <h2>Chi tiết Sinh viên</h2>

        {loading && <p className="loading-message">Đang tải chi tiết...</p>}
        {error && <p className="error-message">{error}</p>}

        {!loading && !error && student && (
          <>
            <div className="detail-header">
              {/* Kiểm tra đường dẫn ảnh. Nếu backend trả về '/uploads/...' thì không cần nối thêm.
                  Nếu backend chỉ trả về tên file, ví dụ 'avatar.jpg', bạn cần nối như sau:
                  src={`http://localhost:8080/uploads/${student.avatar}`}
                  Tuy nhiên, apiFetch đã có base URL, nên bạn có thể thử:
                  src={student.avatar.startsWith('/') ? student.avatar : `/uploads/${student.avatar}`}
                  Giả định backend trả về đường dẫn tương đối '/uploads/...'
              */}
              {student.avatar ? (
                // Giả định student.avatar là đường dẫn tương đối từ gốc server, ví dụ: "/uploads/image.jpg"
                <img
                  src={`http://localhost:8080${student.avatar}`} // Nối với base URL của backend
                  alt={student.name}
                  className="detail-avatar"
                />
              ) : (
                <div className="no-avatar detail-avatar">
                  <i className="fas fa-user-circle fa-5x"></i>{" "}
                  {/* FontAwesome user icon */}
                </div>
              )}
              <h3>{student.name}</h3>
            </div>
            <div className="detail-grid">
              <div className="detail-item">
                <strong>ID:</strong> {student.id}
              </div>
              <div className="detail-item">
                <strong>Email:</strong> {student.email}
              </div>
              <div className="detail-item">
                <strong>Số điện thoại:</strong> {student.phone}
              </div>
              <div className="detail-item">
                <strong>Ngày sinh:</strong>{" "}
                {student.birthday
                  ? new Date(student.birthday).toLocaleDateString("vi-VN") // Định dạng theo vùng miền Việt Nam
                  : "N/A"}
              </div>
              <div className="detail-item full-width">
                <strong>Vai trò:</strong>{" "}
                {student.userRoles && student.userRoles.length > 0
                  ? student.userRoles
                      .map((ur) => ur.role?.name?.replace("ROLE_", "") || "")
                      .filter(Boolean) // Loại bỏ các giá trị rỗng hoặc undefined
                      .join(", ")
                  : "Không có"}
              </div>
              {/* Thêm các thông tin khác nếu cần, ví dụ danh sách khóa học nếu bạn muốn hiển thị */}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

function Students() {
  const [students, setStudents] = useState([]);
  const [filteredStudents, setFilteredStudents] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [modalLoading, setModalLoading] = useState(false); // Trạng thái loading riêng cho modal
  const [modalError, setModalError] = useState(null); // Trạng thái lỗi riêng cho modal

  const [currentPage, setCurrentPage] = useState(1);
  const [studentsPerPage] = useState(10);

  useEffect(() => {
    fetchStudents();
  }, []);

  useEffect(() => {
    const lowercasedSearchTerm = searchTerm.toLowerCase();
    const results = students.filter(
      (student) =>
        student.name.toLowerCase().includes(lowercasedSearchTerm) ||
        student.email.toLowerCase().includes(lowercasedSearchTerm) ||
        (student.phone &&
          student.phone.toLowerCase().includes(lowercasedSearchTerm)) // Kiểm tra student.phone có tồn tại
    );
    setFilteredStudents(results);
    setCurrentPage(1);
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

  const handleDeleteStudent = async (id, name) => {
    if (
      window.confirm(`Bạn có chắc chắn muốn xóa sinh viên "${name}" không?`)
    ) {
      try {
        await apiFetch(`/admin/user/${id}`, { method: "DELETE" });
        alert(`Đã xóa sinh viên "${name}" thành công!`);
        fetchStudents();
      } catch (err) {
        console.error("Failed to delete student:", err);
        alert("Có lỗi xảy ra khi xóa sinh viên: " + (err.message || ""));
      }
    }
  };

  const handleViewDetails = async (id) => {
    setModalLoading(true); // Bắt đầu loading cho modal
    setModalError(null); // Reset lỗi modal
    setSelectedStudent(null); // Xóa student cũ trước khi tải cái mới
    setShowDetailModal(true); // Mở modal ngay cả khi đang tải

    try {
      const studentDetail = await apiFetch(`/admin/user/detail/${id}`);
      setSelectedStudent(studentDetail);
    } catch (err) {
      console.error("Failed to fetch student details:", err);
      setModalError("Không thể tải chi tiết sinh viên. Vui lòng thử lại.");
    } finally {
      setModalLoading(false); // Kết thúc loading cho modal
    }
  };

  const handleCloseDetailModal = () => {
    setShowDetailModal(false);
    setSelectedStudent(null);
    setModalError(null); // Reset lỗi khi đóng modal
  };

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
          <div className="table-responsive">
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
                          // Nối với base URL của backend để hiển thị ảnh
                          <img
                            src={`http://localhost:8080${student.avatar}`}
                            alt={student.name}
                            className="student-avatar"
                          />
                        ) : (
                          <div className="no-avatar">
                            <i className="fas fa-user-circle"></i>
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
                          onClick={() =>
                            handleDeleteStudent(student.id, student.name)
                          }
                        >
                          Xóa
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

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
      {showDetailModal && (
        <StudentDetailModal
          student={selectedStudent}
          onClose={handleCloseDetailModal}
          loading={modalLoading}
          error={modalError}
        />
      )}
    </div>
  );
}

export default Students;
