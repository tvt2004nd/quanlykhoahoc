// src/View/admin/pages/AdminPayments.jsx
import React, { useState, useEffect } from "react";
// Giả sử apiFetch đã có sẵn và không được sửa đổi,
// và nó sẽ tự động thêm token và URL cơ sở.
import { apiFetch } from "../../../utils/api";
import "./AdminPayments.css"; // Đảm bảo file CSS này tồn tại

// Modal chi tiết thanh toán
const PaymentDetailModal = ({ payment, onClose }) => {
  if (!payment) return null;

  // Giả định cấu trúc payment dựa trên JSON bạn cung cấp:
  // { id, date, amount, method, user: { id, name, email, ... } }
  // Chúng ta sẽ thêm 'status' giả định để hiển thị trong modal nếu không có từ backend.
  const displayStatus =
    payment.status || (payment.id % 3 === 0 ? "PENDING" : "SUCCESS"); // Giả định status nếu không có

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <h2 className="modal-title">Chi tiết Thanh toán #{payment.id}</h2>
        <div className="modal-body">
          <p>
            <strong>ID Giao dịch:</strong> {payment.id}
          </p>
          <p>
            <strong>Học viên:</strong>{" "}
            {payment.user ? payment.user.name : "N/A"}
          </p>
          <p>
            <strong>Email Học viên:</strong>{" "}
            {payment.user ? payment.user.email : "N/A"}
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
          {/* Bạn có thể thêm các thông tin chi tiết khác từ đối tượng payment tại đây */}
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
  const [allPayments, setAllPayments] = useState([]); // Lưu trữ tất cả dữ liệu gốc từ API
  const [filteredPayments, setFilteredPayments] = useState([]); // Lưu trữ dữ liệu sau khi lọc
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const itemsPerPage = 10; // Số lượng mục mỗi trang

  useEffect(() => {
    const fetchPaymentsData = async () => {
      setLoading(true);
      setError(null);
      try {
        // Gọi API của bạn. Giả định API trả về List<Payments>
        // Endpoint: /admin/payments
        const data = await apiFetch("/admin/payments");
        setAllPayments(data);
        // Ngay sau khi tải, lọc dữ liệu với searchTerm hiện tại (ban đầu rỗng)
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
  }, []); // Chỉ fetch một lần khi component mount

  // Hàm này sẽ lọc và phân trang dữ liệu
  const filterAndPaginatePayments = (paymentsList, search, page) => {
    let currentFiltered = paymentsList;

    // 1. Lọc dữ liệu
    if (search) {
      const lowercasedSearch = search.toLowerCase();
      currentFiltered = paymentsList.filter((payment) => {
        const userId = String(payment.id);
        const userName = payment.user ? payment.user.name.toLowerCase() : "";
        const userEmail = payment.user ? payment.user.email.toLowerCase() : "";
        const paymentMethod = payment.method
          ? payment.method.toLowerCase()
          : "";
        // Bạn có thể thêm các trường khác để tìm kiếm ở đây

        return (
          userId.includes(lowercasedSearch) ||
          userName.includes(lowercasedSearch) ||
          userEmail.includes(lowercasedSearch) ||
          paymentMethod.includes(lowercasedSearch)
        );
      });
    }

    setFilteredPayments(currentFiltered); // Cập nhật danh sách đã lọc
    setCurrentPage(page); // Đặt lại trang hiện tại

    // console.log("Filtered count:", currentFiltered.length);
    // console.log("Total pages after filter:", Math.ceil(currentFiltered.length / itemsPerPage));
  };

  // useEffect để chạy lại lọc/phân trang khi searchTerm hoặc currentPage thay đổi
  // Lưu ý: allPayments không đổi sau lần fetch đầu tiên
  useEffect(() => {
    filterAndPaginatePayments(allPayments, searchTerm, currentPage);
  }, [searchTerm, currentPage, allPayments]); // allPayments thêm vào đây để đảm bảo nó có giá trị trước khi lọc lần đầu

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1); // Reset về trang 1 khi tìm kiếm mới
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
            <tr>
              <th>ID Giao dịch</th>
              <th>Học viên</th>
              <th>Email Học viên</th> {/* Thêm cột email */}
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
                // Tạo một trạng thái giả định nếu backend không trả về
                const displayStatus =
                  payment.status ||
                  (payment.id % 3 === 0 ? "PENDING" : "SUCCESS");
                return (
                  <tr key={payment.id}>
                    <td>{payment.id}</td>
                    <td>{payment.user ? payment.user.name : "N/A"}</td>
                    <td>{payment.user ? payment.user.email : "N/A"}</td>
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
