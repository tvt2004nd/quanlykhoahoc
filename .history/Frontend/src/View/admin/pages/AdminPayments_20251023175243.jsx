// src/View/admin/pages/AdminPayments.jsx
import React, { useState, useEffect } from "react";
import { apiFetch } from "../../../utils/api";
import "./AdminPayments.css";

// Hàm helper để lấy tên/email user an toàn
const getUserInfo = (user, field) => {
  if (typeof user === "object" && user !== null && user[field]) {
    return user[field];
  }
  if (typeof user === "number") {
    return `ID: ${user}`; // Nếu user chỉ là một số (ID), hiển thị ID
  }
  return "N/A"; // Trường hợp khác
};

// Modal chi tiết thanh toán
const PaymentDetailModal = ({ payment, onClose }) => {
  if (!payment) return null;

  const userName = getUserInfo(payment.user, "name");
  const userEmail = getUserInfo(payment.user, "email");
  const displayStatus =
    payment.status || (payment.id % 3 === 0 ? "PENDING" : "SUCCESS");

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <h2 className="modal-title">Chi tiết Thanh toán #{payment.id}</h2>
        <div className="modal-body">
          <p>
            <strong>ID Giao dịch:</strong> {payment.id}
          </p>
          <p>
            <strong>Học viên:</strong> {userName}
          </p>
          <p>
            <strong>Email Học viên:</strong> {userEmail}
          </p>
          <p>
            <strong>Số tiền:</strong> {payment.amount.toLocaleString("vi-VN")}{" "}
            VND
          </p>
          <p>
            <strong>Phương thức:</strong> {payment.method}
          </p>
          <p>
            <strong>Ngày:</strong>{" "}
            {new Date(payment.date).toLocaleDateString("vi-VN")}
          </p>
          <p>
            <strong>Trạng thái:</strong>{" "}
            <span
              className={`payment-status ${
                displayStatus === "SUCCESS"
                  ? "success"
                  : displayStatus === "PENDING"
                  ? "pending"
                  : "failed"
              }`}
            >
              {displayStatus === "SUCCESS"
                ? "Thành công"
                : displayStatus === "PENDING"
                ? "Đang chờ"
                : "Thất bại"}
            </span>
          </p>
        </div>
        <div className="modal-footer">
          <button className="admin-action-btn" onClick={onClose}>
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
};

export default function AdminPayments() {
  const [allPayments, setAllPayments] = useState([]);
  const [filteredPayments, setFilteredPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const itemsPerPage = 10;

  useEffect(() => {
    const fetchPaymentsData = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await apiFetch("/admin/payments");
        setAllPayments(data);
        filterAndPaginatePayments(data, searchTerm, 1);
      } catch (err) {
        setError(err.message);
        setAllPayments([]);
        setFilteredPayments([]);
      } finally {
        setLoading(false);
      }
    };

    fetchPaymentsData();
  }, []);

  const filterAndPaginatePayments = (paymentsList, search, page) => {
    let currentFiltered = paymentsList;

    if (search) {
      const lowercasedSearch = search.toLowerCase();
      currentFiltered = paymentsList.filter((payment) => {
        const userIdString = String(payment.id);
        const userName = getUserInfo(payment.user, "name").toLowerCase();
        const userEmail = getUserInfo(payment.user, "email").toLowerCase();
        const paymentMethod = payment.method
          ? payment.method.toLowerCase()
          : "";

        return (
          userIdString.includes(lowercasedSearch) ||
          userName.includes(lowercasedSearch) ||
          userEmail.includes(lowercasedSearch) ||
          paymentMethod.includes(lowercasedSearch)
        );
      });
    }

    setFilteredPayments(currentFiltered);
    setCurrentPage(page);
  };

  useEffect(() => {
    filterAndPaginatePayments(allPayments, searchTerm, currentPage);
  }, [searchTerm, currentPage, allPayments]);

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  };

  const handleViewDetails = (payment) => {
    setSelectedPayment(payment);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedPayment(null);
  };

  const totalPages = Math.ceil(filteredPayments.length / itemsPerPage);

  const paginatedPayments = filteredPayments.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handlePageChange = (newPage) => {
    if (newPage > 0 && newPage <= totalPages) {
      setCurrentPage(newPage);
    }
  };

  if (loading)
    return <div className="admin-loading">Đang tải dữ liệu thanh toán...</div>;
  if (error) return <div className="admin-error">Lỗi: {error}</div>;

  return (
    <div className="admin-page-container">
      <h1 className="admin-page-title">Quản lý Thanh toán</h1>

      <div className="admin-controls">
        <input
          type="text"
          placeholder="Tìm kiếm theo ID, học viên, email, phương thức..."
          className="admin-search-input"
          value={searchTerm}
          onChange={handleSearchChange}
        />
      </div>

      <div className="admin-table-wrapper">
        <table className="admin-data-table">
          <thead>
            {/* Lỗi khoảng trắng: Đảm bảo không có khoảng trắng giữa các thẻ <th> */}
            <tr>
              <th>ID Giao dịch</th>
              <th>Học viên</th>
              <th>Email Học viên</th>
              <th>Số tiền</th>
              <th>Phương thức</th>
              <th>Ngày</th>
              <th>Trạng thái</th>
              <th>Hành động</th>
            </tr>
          </thead>
          <tbody>
            {paginatedPayments.length === 0 ? (
              <tr>
                <td colSpan="8" className="no-data-message">
                  Không có dữ liệu thanh toán nào phù hợp.
                </td>
              </tr>
            ) : (
              paginatedPayments.map((payment) => {
                const userName = getUserInfo(payment.user, "name");
                const userEmail = getUserInfo(payment.user, "email");
                const displayStatus =
                  payment.status ||
                  (payment.id % 3 === 0 ? "PENDING" : "SUCCESS");
                return (
                  // Lỗi khoảng trắng: Đảm bảo không có khoảng trắng giữa các thẻ <td>
                  <tr key={payment.id}>
                    <td>{payment.id}</td>
                    <td>{userName}</td>
                    <td>{userEmail}</td>
                    <td>{payment.amount.toLocaleString("vi-VN")} VND</td>
                    <td>{payment.method}</td>
                    <td>
                      {new Date(payment.date).toLocaleDateString("vi-VN")}
                    </td>
                    <td>
                      <span
                        className={`payment-status ${
                          displayStatus === "SUCCESS"
                            ? "success"
                            : displayStatus === "PENDING"
                            ? "pending"
                            : "failed"
                        }`}
                      >
                        {displayStatus === "SUCCESS"
                          ? "Thành công"
                          : displayStatus === "PENDING"
                          ? "Đang chờ"
                          : "Thất bại"}
                      </span>
                    </td>
                    <td>
                      <button
                        className="admin-action-btn view-btn"
                        onClick={() => handleViewDetails(payment)}
                      >
                        Xem chi tiết
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <div className="admin-pagination">
        <button
          onClick={() => handlePageChange(currentPage - 1)}
          disabled={currentPage === 1}
        >
          Trước
        </button>
        <span>
          Trang {currentPage} trên {totalPages}
        </span>
        <button
          onClick={() => handlePageChange(currentPage + 1)}
          disabled={currentPage === totalPages || totalPages === 0}
        >
          Sau
        </button>
      </div>

      {isModalOpen && (
        <PaymentDetailModal
          payment={selectedPayment}
          onClose={handleCloseModal}
        />
      )}
    </div>
  );
}
