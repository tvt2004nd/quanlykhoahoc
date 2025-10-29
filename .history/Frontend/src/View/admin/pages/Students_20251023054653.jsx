import React, { useEffect, useState } from "react";
import { apiFetch } from "../../../utils/api"; // Adjust the path as needed
import DataTable from "react-data-table-component";
import Swal from "sweetalert2"; // Vẫn giữ SweetAlert2 vì nó tiện lợi và có thể tùy chỉnh CSS dễ dàng

import "./Students.css"; // Import file CSS tùy chỉnh của bạn

function Students() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [userCourses, setUserCourses] = useState([]);
  const [userPayments, setUserPayments] = useState([]);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState(null);

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const data = await apiFetch("/admin/users/students");
      setStudents(data);
    } catch (err) {
      setError("Failed to fetch students: " + err.message);
      console.error("Error fetching students:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const handleDelete = async (userId) => {
    Swal.fire({
      title: "Bạn có chắc chắn muốn xóa?",
      text: "Bạn sẽ không thể khôi phục lại học sinh này!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Xóa",
      cancelButtonText: "Hủy bỏ",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await apiFetch(`/admin/user/${userId}`, { method: "DELETE" });
          Swal.fire("Đã xóa!", "Học sinh đã được xóa thành công.", "success");
          fetchStudents(); // Refresh the list
        } catch (err) {
          Swal.fire("Lỗi!", "Không thể xóa học sinh: " + err.message, "error");
          console.error("Error deleting student:", err);
        }
      }
    });
  };

  const handleShowDetail = async (user) => {
    setSelectedUser(user);
    setShowDetailModal(true);
    setDetailLoading(true);
    setDetailError(null);
    setUserCourses([]);
    setUserPayments([]);

    try {
      const courses = await apiFetch(`/admin/courses/student/${user.id}`);
      setUserCourses(courses);

      const payments = await apiFetch(`/admin/payments/user/${user.id}`);
      setUserPayments(payments);
    } catch (err) {
      setDetailError("Không thể tải thông tin chi tiết: " + err.message);
      console.error("Error fetching user details:", err);
    } finally {
      setDetailLoading(false);
    }
  };

  const handleCloseDetailModal = () => {
    setShowDetailModal(false);
    setSelectedUser(null);
    setUserCourses([]);
    setUserPayments([]);
    setDetailError(null);
  };

  const filteredStudents = students.filter(
    (student) =>
      (student.name &&
        student.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (student.email &&
        student.email.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (student.phone &&
        student.phone.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const columns = [
    {
      name: "Ảnh đại diện",
      selector: (row) => (
        <img
          src={row.avatar || "https://via.placeholder.com/50"}
          alt="Avatar"
          className="avatar-image"
        />
      ),
      sortable: false,
      grow: 0.5,
    },
    {
      name: "Tên",
      selector: (row) => row.name,
      sortable: true,
      width: "150px",
    },
    {
      name: "Email",
      selector: (row) => row.email,
      sortable: true,
      width: "200px",
    },
    {
      name: "Số điện thoại",
      selector: (row) => row.phone,
      sortable: true,
      width: "150px",
    },
    {
      name: "Ngày sinh",
      selector: (row) =>
        row.birthday ? new Date(row.birthday).toLocaleDateString() : "N/A",
      sortable: true,
      width: "120px",
    },
    {
      name: "Hành động",
      cell: (row) => (
        <div className="action-buttons">
          <button
            className="action-button detail"
            onClick={() => handleShowDetail(row)}
          >
            Chi tiết
          </button>
          <button
            className="action-button delete"
            onClick={() => handleDelete(row.id)}
          >
            Xóa
          </button>
        </div>
      ),
      ignoreRowClick: true,
      allowOverflow: true,
      button: true,
      width: "180px",
    },
  ];

  if (loading)
    return <div className="text-center mt-5">Đang tải học sinh...</div>;
  if (error) return <div className="alert alert-danger mt-5">{error}</div>;

  return (
    <div className="admin-page">
      <h1 className="mb-4">Quản lý Học sinh</h1>

      <div className="mb-3">
        <input
          type="text"
          className="search-input"
          placeholder="Tìm kiếm theo tên, email, hoặc số điện thoại..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <DataTable
        columns={columns}
        data={filteredStudents}
        pagination
        highlightOnHover
        pointerOnHover
        noDataComponent="Không có dữ liệu học sinh"
        // Bạn có thể thêm styled-components cho DataTable nếu muốn tùy chỉnh sâu hơn
        // hoặc ghi đè CSS thông qua các selector của rdt_Table/rdt_TableHeadRow/v.v.
      />

      {/* User Detail Modal */}
      {showDetailModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2 className="modal-title">Thông tin chi tiết Học sinh</h2>
              <button
                className="modal-close-button"
                onClick={handleCloseDetailModal}
              >
                &times;
              </button>
            </div>
            <div className="modal-body">
              {detailLoading && (
                <div className="text-center">Đang tải chi tiết...</div>
              )}
              {detailError && (
                <div className="alert alert-danger">{detailError}</div>
              )}
              {selectedUser && !detailLoading && !detailError && (
                <div>
                  <div className="text-center mb-4">
                    <img
                      src={
                        selectedUser.avatar || "https://via.placeholder.com/100"
                      }
                      alt="Avatar"
                      className="user-avatar-detail"
                    />
                  </div>
                  <p>
                    <strong>Tên:</strong> {selectedUser.name}
                  </p>
                  <p>
                    <strong>Email:</strong> {selectedUser.email}
                  </p>
                  <p>
                    <strong>Số điện thoại:</strong> {selectedUser.phone}
                  </p>
                  <p>
                    <strong>Ngày sinh:</strong>{" "}
                    {selectedUser.birthday
                      ? new Date(selectedUser.birthday).toLocaleDateString()
                      : "N/A"}
                  </p>
                  {/* Thêm các thông tin khác của user nếu cần */}

                  <h4 className="mt-4">Khóa học đã mua</h4>
                  {userCourses.length > 0 ? (
                    <ul className="list-group">
                      {userCourses.map((course) => (
                        <li key={course.id} className="list-group-item">
                          {course.name} (Giá:{" "}
                          {course.price.toLocaleString("vi-VN")} VNĐ)
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p>Chưa mua khóa học nào.</p>
                  )}

                  <h4 className="mt-4">Lịch sử giao dịch</h4>
                  {userPayments.length > 0 ? (
                    <ul className="list-group">
                      {userPayments.map((payment) => (
                        <li key={payment.id} className="list-group-item">
                          Ngày: {new Date(payment.date).toLocaleDateString()} -
                          Số tiền: {payment.amount.toLocaleString("vi-VN")} VNĐ
                          - Phương thức: {payment.method}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p>Chưa có giao dịch nào.</p>
                  )}
                </div>
              )}
            </div>
            <div className="modal-footer">
              <button className="close-button" onClick={handleCloseDetailModal}>
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Students;
