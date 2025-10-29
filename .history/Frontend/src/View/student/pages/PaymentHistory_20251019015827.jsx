import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiFetch } from "../../../utils/api";
import "@fortawesome/fontawesome-free/css/all.min.css";
import "./PaymentHistorySV.css"; // Import CSS mới cho PaymentHistory
import StudentSidebar from "../../../components/StudentSidebar/StudentSidebar"; // Giả định bạn có StudentSidebar component

export default function PaymentHistory() {
  const navigate = useNavigate();
  const [paymentHistory, setPaymentHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchPaymentHistory = async () => {
      setLoading(true);
      setError(null);
      const token = localStorage.getItem("token");

      if (!token) {
        setError("Bạn cần đăng nhập để xem lịch sử giao dịch.");
        setLoading(false);
        navigate("/login");
        return;
      }

      try {
        const response = await apiFetch("/student/payment", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        // Kiểm tra nếu response là một string (thông báo lỗi) thay vì list
        if (typeof response === "string") {
          throw new Error(response); // Ném lỗi để bắt ở catch
        }

        // Cần fetch thông tin khóa học cho từng enrollmentId trong payment
        const historyWithCourseNames = await Promise.all(
          response.map(async (item) => {
            let courseName = "Không tìm thấy khóa học";
            let courseId = null;
            if (item.enrollment && item.enrollment.courseId) {
              try {
                const courseData = await apiFetch(
                  `/courses/${item.enrollment.courseId}`
                );
                courseName = courseData.name;
                courseId = courseData.courseId; // Lưu ID khóa học để tạo link
              } catch (courseError) {
                console.warn(
                  `Không thể lấy thông tin khóa học cho enrollment ID ${item.enrollment.enrollId}:`,
                  courseError
                );
              }
            }
            return {
              id: item.paymentId,
              course: courseName,
              courseId: courseId, // Thêm courseId
              amount: item.amount,
              method: item.method,
              date: new Date(item.date).toLocaleDateString("vi-VN"), // Format ngày tháng
            };
          })
        );
        setPaymentHistory(historyWithCourseNames);
      } catch (err) {
        console.error("Lỗi khi lấy lịch sử giao dịch:", err);
        const errorMessage =
          err.message || "Không thể tải lịch sử giao dịch. Vui lòng thử lại.";
        if (
          errorMessage.includes("Phiên đăng nhập đã hết hạn") ||
          (err.response && err.response.status === 401)
        ) {
          setError("Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.");
          localStorage.removeItem("token");
          navigate("/login");
        } else {
          setError(errorMessage);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchPaymentHistory();
  }, [navigate]);

  if (loading) {
    return (
      <div className="student-payment-history-wrapper">
        <StudentSidebar />
        <div className="student-main-content-area-profile student-loading-state">
          <div className="student-loading-spinner">
            <i className="fas fa-spinner fa-spin fa-3x"></i>
            <p>Đang tải lịch sử giao dịch của bạn...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="student-payment-history-wrapper">
        <StudentSidebar />
        <div className="student-main-content-area-profile student-error-state">
          <h1 className="student-page-title">
            <i className="fas fa-hand-holding-usd"></i> Lịch sử Giao dịch
          </h1>
          <div className="student-error-message-box">
            <i className="fas fa-exclamation-triangle fa-2x"></i>
            <p>{error}</p>
            {error.includes("đăng nhập lại") && (
              <button
                className="student-btn-primary"
                onClick={() => navigate("/login")}
              >
                Đăng nhập ngay
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="student-payment-history-wrapper">
      <StudentSidebar />
      <div className="student-main-content-area-profile">
        <header className="student-payment-hero">
          <div className="student-hero-content">
            <h1 className="student-hero-title">Lịch sử Giao dịch</h1>
            <p className="student-hero-subtitle">
              Xem lại tất cả các giao dịch đã thực hiện để mua khóa học.
            </p>
          </div>
        </header>

        <div className="student-payment-history-container">
          <h1 className="student-page-title">
            <i className="fas fa-history"></i> Chi tiết Giao dịch
          </h1>
          {paymentHistory.length === 0 ? (
            <div className="student-no-history-message">
              <i className="fas fa-money-bill-alt fa-5x"></i>
              <h2>Bạn chưa có giao dịch nào.</h2>
              <p>Hãy đăng ký khóa học và bắt đầu hành trình học tập của bạn!</p>
              <Link to="/" className="student-browse-courses-btn">
                <i className="fas fa-search"></i> Khám phá khóa học
              </Link>
            </div>
          ) : (
            <div className="student-table-responsive">
              <table className="student-data-table">
                <thead>
                  <tr>
                    <th>Mã GD</th>
                    <th>Khóa học</th>
                    <th>Số tiền</th>
                    <th>Phương thức</th>
                    <th>Ngày GD</th>
                    <th>Hành động</th>
                  </tr>
                </thead>
                <tbody>
                  {paymentHistory.map((item) => (
                    <tr key={item.id}>
                      <td>{item.id}</td>
                      <td>
                        {item.courseId ? (
                          <Link
                            to={`/student/course/${item.courseId}`}
                            className="student-table-link"
                          >
                            {item.course}
                          </Link>
                        ) : (
                          item.course
                        )}
                      </td>
                      <td>
                        <strong>
                          {item.amount.toLocaleString("vi-VN")} VND
                        </strong>
                      </td>
                      <td>{item.method}</td>
                      <td>{item.date}</td>
                      <td>
                        {item.courseId && (
                          <Link
                            to={`/student/course/${item.courseId}`}
                            className="student-btn-view-course"
                          >
                            <i className="fas fa-eye"></i> Xem khóa học
                          </Link>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
