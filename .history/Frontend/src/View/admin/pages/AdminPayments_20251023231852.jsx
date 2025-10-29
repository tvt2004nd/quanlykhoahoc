import React, { useState, useEffect, useCallback, useRef } from "react";
import { apiFetch } from "../../../utils/api";
import "./AdminPayments.css";

// Hàm helper để lấy thông tin user an toàn
const getUserInfo = (user, field, userCache) => {
  if (typeof user === "object" && user !== null && user[field]) {
    return user[field];
  }
  if (
    typeof user === "number" &&
    userCache &&
    userCache[user] &&
    userCache[user][field]
  ) {
    return userCache[user][field];
  }
  if (typeof user === "number") {
    return `ID: ${user} (Đang tải...)`;
  }
  return "N/A";
};

export default function AdminPayments() {
  const [allPayments, setAllPayments] = useState([]);
  const [filteredPayments, setFilteredPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDay, setSelectedDay] = useState(""); // NEW: State for day filter
  const [selectedMonth, setSelectedMonth] = useState(""); // Existing state for month filter
  const [selectedYear, setSelectedYear] = useState(""); // NEW: State for year filter
  const [currentPage, setCurrentPage] = useState(1);

  const [userCache, setUserCache] = useState({});
  const fetchingUserIds = useRef(new Set());
  const courseCache = useRef({});
  const fetchingCourseIds = useRef(new Set());

  const itemsPerPage = 10;

  const getCourseInfo = useCallback(async (enrollmentId) => {
    if (!enrollmentId) return null;

    if (courseCache.current[enrollmentId]) {
      return courseCache.current[enrollmentId];
    }

    if (fetchingCourseIds.current.has(enrollmentId)) {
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
  }, []);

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
        // Initial filter and paginate
        filterAndPaginatePayments(
          data,
          searchTerm,
          selectedDay,
          selectedMonth,
          selectedYear,
          1
        );

        const userIdsToFetch = new Set();
        const enrollmentIdsToFetchCourse = new Set();

        data.forEach((payment) => {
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

          if (
            payment.enrollment &&
            typeof payment.enrollment === "number" &&
            !courseCache.current[payment.enrollment]
          ) {
            enrollmentIdsToFetchCourse.add(payment.enrollment);
          }
        });

        userIdsToFetch.forEach((id) => fetchUserDetails(id));
        enrollmentIdsToFetchCourse.forEach((id) => getCourseInfo(id));
      } catch (err) {
        setError(err.message);
        setAllPayments([]);
        setFilteredPayments([]);
      } finally {
        setLoading(false);
      }
    };

    fetchPaymentsData();
  }, [fetchUserDetails, getCourseInfo]);

  const filterAndPaginatePayments = (
    paymentsList,
    search,
    day,
    month,
    year,
    page
  ) => {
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

    // 2. Lọc theo ngày
    if (day) {
      const selectedDayNum = parseInt(day, 10);
      currentFiltered = currentFiltered.filter((payment) => {
        const paymentDay = new Date(payment.date).getDate(); // getDate() returns 1-31
        return paymentDay === selectedDayNum;
      });
    }

    // 3. Lọc theo tháng
    if (month) {
      const selectedMonthNum = parseInt(month, 10); // getMonth() returns 0-11, so add 1
      currentFiltered = currentFiltered.filter((payment) => {
        const paymentMonth = new Date(payment.date).getMonth() + 1;
        return paymentMonth === selectedMonthNum;
      });
    }

    // 4. Lọc theo năm
    if (year) {
      const selectedYearNum = parseInt(year, 10);
      currentFiltered = currentFiltered.filter((payment) => {
        const paymentYear = new Date(payment.date).getFullYear();
        return paymentYear === selectedYearNum;
      });
    }

    setFilteredPayments(currentFiltered);
    setCurrentPage(page);
  };

  useEffect(() => {
    filterAndPaginatePayments(
      allPayments,
      searchTerm,
      selectedDay, // Pass selectedDay
      selectedMonth,
      selectedYear, // Pass selectedYear
      currentPage
    );
  }, [
    searchTerm,
    selectedDay,
    selectedMonth,
    selectedYear,
    currentPage,
    allPayments,
    userCache,
  ]);

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  };

  const handleDayChange = (e) => {
    setSelectedDay(e.target.value);
    setCurrentPage(1);
  };

  const handleMonthChange = (e) => {
    setSelectedMonth(e.target.value);
    setCurrentPage(1);
  };

  const handleYearChange = (e) => {
    setSelectedYear(e.target.value);
    setCurrentPage(1);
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

  // Generate options for days, months, years
  const days = Array.from({ length: 31 }, (_, i) =>
    String(i + 1).padStart(2, "0")
  );
  const months = Array.from({ length: 12 }, (_, i) => ({
    value: String(i + 1).padStart(2, "0"),
    label: `Tháng ${i + 1}`,
  }));
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 10 }, (_, i) => String(currentYear - i)); // Last 10 years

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

        {/* NEW: Dropdown lọc theo ngày */}
        <select
          className="admin-select-filter"
          value={selectedDay}
          onChange={handleDayChange}
        >
          <option value="">Ngày</option>
          {days.map((day) => (
            <option key={day} value={day}>
              {day}
            </option>
          ))}
        </select>

        {/* Dropdown lọc theo tháng */}
        <select
          className="admin-select-filter"
          value={selectedMonth}
          onChange={handleMonthChange}
        >
          <option value="">Tháng</option>
          {months.map((month) => (
            <option key={month.value} value={month.value}>
              {month.label}
            </option>
          ))}
        </select>

        {/* NEW: Dropdown lọc theo năm */}
        <select
          className="admin-select-filter"
          value={selectedYear}
          onChange={handleYearChange}
        >
          <option value="">Năm</option>
          {years.map((year) => (
            <option key={year} value={year}>
              {year}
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
              <th>Khóa học</th>
              <th>Số tiền</th>
              <th>Phương thức</th>
              <th>Ngày</th>
              <th>Trạng thái</th>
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
                const userName = getUserInfo(payment.user, "name", userCache);
                const userEmail = getUserInfo(payment.user, "email", userCache);
                const displayStatus =
                  payment.status ||
                  (payment.id % 3 === 0 ? "PENDING" : "SUCCESS");

                const courseNameInTable =
                  payment.enrollment && courseCache.current[payment.enrollment]
                    ? courseCache.current[payment.enrollment].name
                    : payment.enrollment
                    ? "Đang tải..."
                    : "N/A";

                return (
                  <tr key={payment.id}>
                    <td>{payment.id}</td>
                    <td>{userName}</td>
                    <td>{userEmail}</td>
                    <td>{courseNameInTable}</td>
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
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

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
    </div>
  );
}
