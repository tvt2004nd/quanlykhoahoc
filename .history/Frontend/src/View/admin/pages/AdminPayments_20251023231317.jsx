import React, { useState, useEffect, useCallback, useRef } from "react";
import { apiFetch } from "../../../utils/api";
import "./AdminPayments.css"; // Đảm bảo file CSS này tồn tại

// Hàm helper để lấy thông tin user an toàn
const getUserInfo = (user, field, userCache) => {
  // Trường hợp user là một đối tượng đầy đủ (có thể từ payment trực tiếp hoặc từ cache)
  if (typeof user === "object" && user !== null && user[field]) {
    return user[field];
  }
  // Trường hợp user là một ID số và có trong cache
  if (
    typeof user === "number" &&
    userCache &&
    userCache[user] &&
    userCache[user][field]
  ) {
    return userCache[user][field];
  }
  // Trường hợp user là một ID số nhưng không có trong cache
  if (typeof user === "number") {
    return `ID: ${user} (Đang tải...)`;
  }
  return "N/A";
};

// Modal chi tiết thanh toán
const PaymentDetailModal = ({ payment, onClose, userCache, fetchedCourse }) => {
  if (!payment) return null;

  const userName = getUserInfo(payment.user, "name", userCache);
  const userEmail = getUserInfo(payment.user, "email", userCache);
  const displayStatus =
    payment.status || (payment.id % 3 === 0 ? "PENDING" : "SUCCESS");

  // Sử dụng fetchedCourse để hiển thị thông tin khóa học
  const courseName = fetchedCourse
    ? fetchedCourse.name
    : "Đang tải khóa học...";
  const courseId = fetchedCourse ? fetchedCourse.id : "N/A";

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
          {/* HIỂN THỊ THÔNG TIN KHÓA HỌC */}
          <p>
            <strong>Khóa học đã mua:</strong> {courseName} (ID: {courseId})
          </p>
          <p>
            <strong>Số tiền thanh toán:</strong>{" "}
            {payment.amount.toLocaleString("vi-VN")} VND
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
  const [selectedMonth, setSelectedMonth] = useState(""); // State mới cho lọc tháng
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [fetchedCourse, setFetchedCourse] = useState(null); // State để lưu thông tin khóa học đã fetch

  const [userCache, setUserCache] = useState({});
  const fetchingUserIds = useRef(new Set());
  const courseCache = useRef({}); // Cache cho thông tin khóa học
  const fetchingCourseIds = useRef(new Set()); // Theo dõi các khóa học đang được fetch

  const itemsPerPage = 10;

  // Hàm helper để lấy thông tin khóa học (dùng cho bảng chính và filter)
  const getCourseInfo = useCallback(async (enrollmentId) => {
    if (!enrollmentId) return null;

    if (courseCache.current[enrollmentId]) {
      return courseCache.current[enrollmentId];
    }

    if (fetchingCourseIds.current.has(enrollmentId)) {
      // Trả về một placeholder hoặc null nếu đang fetch để tránh deadlock
      return { name: "Đang tải...", id: enrollmentId };
    }

    fetchingCourseIds.current.add(enrollmentId);
    try {
      const courseData = await apiFetch(
        `/admin/enrollment/${enrollmentId}/course`
      );
      courseCache.current = {
        ...courseCache.current,
        [enrollmentId]: courseData,
      };
      return courseData;
    } catch (err) {
      console.error(
        `Failed to fetch course for enrollment ${enrollmentId}:`,
        err
      );
      courseCache.current = {
        ...courseCache.current,
        [enrollmentId]: { name: "Lỗi tải khóa học", id: enrollmentId },
      };
      return courseCache.current[enrollmentId];
    } finally {
      fetchingCourseIds.current.delete(enrollmentId);
    }
  }, []); // Không có dependencies để cache.current được dùng xuyên suốt

  const fetchUserDetails = useCallback(
    async (userId) => {
      if (fetchingUserIds.current.has(userId) || userCache[userId]) {
        return;
      }

      fetchingUserIds.current.add(userId);
      try {
        const userData = await apiFetch(`/admin/user/detail/${userId}`);
        setUserCache((prevCache) => ({
          ...prevCache,
          [userId]: userData,
        }));
      } catch (err) {
        console.error(`Failed to fetch user ${userId}:`, err);
        setUserCache((prevCache) => ({
          ...prevCache,
          [userId]: { name: "Lỗi tải", email: "Lỗi tải" },
        }));
      } finally {
        fetchingUserIds.current.delete(userId);
      }
    },
    [userCache]
  );

  useEffect(() => {
    const fetchPaymentsData = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await apiFetch("/admin/payments");
        setAllPayments(data);
        // Lọc và phân trang ban đầu (có thể có tháng được chọn sẵn)
        filterAndPaginatePayments(data, searchTerm, selectedMonth, 1);

        const userIdsToFetch = new Set();
        const enrollmentIdsToFetchCourse = new Set(); // Các enrollment ID cần fetch course

        data.forEach((payment) => {
          // Xử lý user
          if (typeof payment.user === "number" && !userCache[payment.user]) {
            userIdsToFetch.add(payment.user);
          } else if (
            typeof payment.user === "object" &&
            payment.user !== null &&
            !userCache[payment.user.id]
          ) {
            setUserCache((prevCache) => ({
              ...prevCache,
              [payment.user.id]: payment.user,
            }));
          }

          // Xử lý enrollment (để fetch course cho bảng chính)
          if (
            payment.enrollment &&
            typeof payment.enrollment === "number" &&
            !courseCache.current[payment.enrollment]
          ) {
            enrollmentIdsToFetchCourse.add(payment.enrollment);
          }
        });

        userIdsToFetch.forEach((id) => fetchUserDetails(id));
        enrollmentIdsToFetchCourse.forEach((id) => getCourseInfo(id)); // Bắt đầu fetch courses
      } catch (err) {
        setError(err.message);
        setAllPayments([]);
        setFilteredPayments([]);
      } finally {
        setLoading(false);
      }
    };

    fetchPaymentsData();
  }, [fetchUserDetails, selectedMonth, getCourseInfo]); // Thêm getCourseInfo vào dependencies

  const filterAndPaginatePayments = (paymentsList, search, month, page) => {
    let currentFiltered = paymentsList;

    // 1. Lọc theo từ khóa tìm kiếm
    if (search) {
      const lowercasedSearch = search.toLowerCase();
      currentFiltered = currentFiltered.filter((payment) => {
        const userIdString = String(payment.id);
        const userName = getUserInfo(
          payment.user,
          "name",
          userCache
        ).toLowerCase();
        const userEmail = getUserInfo(
          payment.user,
          "email",
          userCache
        ).toLowerCase();
        const paymentMethod = payment.method
          ? payment.method.toLowerCase()
          : "";

        // Lấy tên khóa học từ cache (nếu có) để tìm kiếm
        const courseNameFromCache =
          payment.enrollment && courseCache.current[payment.enrollment]
            ? courseCache.current[payment.enrollment].name.toLowerCase()
            : "";

        return (
          userIdString.includes(lowercasedSearch) ||
          userName.includes(lowercasedSearch) ||
          userEmail.includes(lowercasedSearch) ||
          paymentMethod.includes(lowercasedSearch) ||
          courseNameFromCache.includes(lowercasedSearch)
        );
      });
    }

    // 2. Lọc theo tháng
    if (month && month !== "") {
      const selectedMonthNum = parseInt(month, 10); // Chuyển tháng sang số
      currentFiltered = currentFiltered.filter((payment) => {
        // Giả định payment.date là "YYYY-MM-DD"
        const paymentMonth = new Date(payment.date).getMonth() + 1; // getMonth() trả về 0-11
        return paymentMonth === selectedMonthNum;
      });
    }

    setFilteredPayments(currentFiltered);
    setCurrentPage(page);
  };

  useEffect(() => {
    // Chạy lại lọc/phân trang khi searchTerm, selectedMonth, currentPage hoặc allPayments/userCache/courseCache thay đổi
    // Để useEffect này có thể phản ứng với courseCache, chúng ta cần một cơ chế để nó nhận biết sự thay đổi của courseCache.current
    // Một cách là force re-render, hoặc đơn giản hơn là đảm bảo `filterAndPaginatePayments` được gọi khi cache thay đổi.
    // Hiện tại, courseCache.current là useRef, không trigger re-render. Chúng ta sẽ gọi nó khi allPayments hoặc searchTerm thay đổi
    filterAndPaginatePayments(
      allPayments,
      searchTerm,
      selectedMonth,
      currentPage
    );
  }, [searchTerm, selectedMonth, currentPage, allPayments, userCache]); // Đã bỏ courseCache ở đây, filter sẽ đọc cache trực tiếp

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1); // Reset về trang 1 khi tìm kiếm mới
  };

  const handleMonthChange = (e) => {
    setSelectedMonth(e.target.value);
    setCurrentPage(1); // Reset về trang 1 khi lọc tháng mới
  };

  const handleViewDetails = async (payment) => {
    setSelectedPayment(payment);
    setFetchedCourse(null); // Reset course khi mở modal mới (hiển thị "Đang tải...")
    setIsModalOpen(true);

    if (payment.enrollment && typeof payment.enrollment === "number") {
      try {
        // Sử dụng getCourseInfo để tận dụng cache
        const courseData = await getCourseInfo(payment.enrollment);
        setFetchedCourse(courseData); // Lưu thông tin khóa học
      } catch (err) {
        console.error(
          `Failed to fetch course for enrollment ${payment.enrollment}:`,
          err
        );
        setFetchedCourse({ name: "Lỗi tải khóa học", id: "N/A" }); // Xử lý lỗi
      }
    } else {
      setFetchedCourse({ name: "Không có thông tin khóa học", id: "N/A" });
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedPayment(null);
    setFetchedCourse(null); // Reset course khi đóng modal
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

  // Tạo danh sách các tháng cho dropdown
  const months = Array.from({ length: 12 }, (_, i) => ({
    value: String(i + 1).padStart(2, "0"), // "01", "02", ...
    label: `Tháng ${i + 1}`,
  }));

  if (loading)
    return <div className="admin-loading">Đang tải dữ liệu thanh toán...</div>;
  if (error) return <div className="admin-error">Lỗi: {error}</div>;

  return (
    <div className="admin-page-container">
      <h1 className="admin-page-title">Quản lý Thanh toán</h1>

      <div className="admin-controls">
        <input
          type="text"
          placeholder="Tìm kiếm theo ID, học viên, email, phương thức, khóa học..."
          className="admin-search-input"
          value={searchTerm}
          onChange={handleSearchChange}
        />
        {/* Dropdown lọc theo tháng */}
        <select
          className="admin-select-filter"
          value={selectedMonth}
          onChange={handleMonthChange}
        >
          <option value="">Tất cả các tháng</option>
          {months.map((month) => (
            <option key={month.value} value={month.value}>
              {month.label}
            </option>
          ))}
        </select>
      </div>

      <div className="admin-table-wrapper">
        <table className="admin-data-table">
          <thead>
            <tr>
              <th>ID Giao dịch</th>
              <th>Học viên</th>
              <th>Email Học viên</th>
              <th>Khóa học</th> {/* THÊM CỘT KHÓA HỌC */}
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
                <td colSpan="9" className="no-data-message">
                  Không có dữ liệu thanh toán nào phù hợp.
                </td>
              </tr>
            ) : (
              paginatedPayments.map((payment) => {
                const userName = getUserInfo(payment.user, "name", userCache);
                const userEmail = getUserInfo(payment.user, "email", userCache);
                const displayStatus =
                  payment.status ||
                  (payment.id % 3 === 0 ? "PENDING" : "SUCCESS");

                // === LẤY THÔNG TIN KHÓA HỌC ĐỂ HIỂN THỊ TRÊN BẢNG ===
                // Lấy tên khóa học từ cache, nếu chưa có thì hiển thị 'Đang tải...'
                const courseNameInTable =
                  payment.enrollment && courseCache.current[payment.enrollment]
                    ? courseCache.current[payment.enrollment].name
                    : payment.enrollment
                    ? "Đang tải..."
                    : "N/A";
                // ===================================================

                return (
                  <tr key={payment.id}>
                    <td>{payment.id}</td>
                    <td>{userName}</td>
                    <td>{userEmail}</td>
                    <td>{courseNameInTable}</td> {/* HIỂN THỊ TÊN KHÓA HỌC */}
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

      {/* Phân trang được đặt trong một div riêng biệt để cố định */}
      <div className="pagination-fixed-bottom">
        <div className="admin-pagination">
          <button
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1}
          >
            Trước
          </button>
          <span>
            Trang {currentPage} trên {totalPages === 0 ? 1 : totalPages}
          </span>
          <button
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage === totalPages || totalPages === 0}
          >
            Sau
          </button>
        </div>
      </div>

      {isModalOpen && (
        <PaymentDetailModal
          payment={selectedPayment}
          onClose={handleCloseModal}
          userCache={userCache}
          fetchedCourse={fetchedCourse}
        />
      )}
    </div>
  );
}
