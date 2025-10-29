import React, { useEffect, useState, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiFetch } from "../../../utils/api";
import "@fortawesome/fontawesome-free/css/all.min.css";
import "./PaymentHistorySV.css"; // Import CSS mới cho PaymentHistory
import Swal from "sweetalert2"; // Import Swal for consistent error handling

export default function PaymentHistory() {
  const navigate = useNavigate();
  const [paymentHistory, setPaymentHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const BASE_BACKEND_URL = "http://localhost:8080"; // Consistent URL

  const formatCurrency = useCallback((value) => {
    if (value == null) return "N/A";
    const numValue = parseFloat(value);
    if (isNaN(numValue)) return "N/A";
    return numValue.toLocaleString("vi-VN", {
      style: "currency",
      currency: "VND",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    });
  }, []);

  useEffect(() => {
    const fetchPaymentData = async () => {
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
        // Fetch completed enrollments from the /student/enrollment endpoint
        const allEnrollmentsResponse = await apiFetch("/student/enrollment", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!Array.isArray(allEnrollmentsResponse)) {
          throw new Error(
            "Dữ liệu trả về từ /student/enrollment không phải mảng."
          );
        }

        const completedEnrollments = allEnrollmentsResponse.filter(
          (e) => e.status && e.status.trim().toUpperCase() === "COMPLETED"
        );

        if (completedEnrollments.length === 0) {
          setPaymentHistory([]); // No completed enrollments means no payments
          setLoading(false);
          return;
        }

        // Now, for each completed enrollment, we fetch its associated payment.
        // The previous code fetched payments directly and then tried to find enrollments.
        // This approach ensures we only look for payments for courses the user has "completed"
        // (i.e., successfully paid for and enrolled).

        const historyWithDetails = await Promise.all(
          completedEnrollments.map(async (enrollment) => {
            let courseName = "Không tìm thấy khóa học";
            let courseId = enrollment.courseId;
            let amount = 0; // Default amount
            let method = "Không xác định";
            let date = enrollment.date
              ? new Date(enrollment.date).toLocaleDateString("vi-VN")
              : "N/A";
            let paymentId = "N/A";
            let courseImage = null;

            if (courseId) {
              try {
                const courseData = await apiFetch(
                  `/student/course/${courseId}`,
                  {
                    headers: { Authorization: `Bearer ${token}` },
                  }
                );
                courseName = courseData.name;
                courseImage = courseData.image;

                // Determine final price after promotion (similar to Cart.js)
                let originalPrice = courseData.price;
                let finalPrice = courseData.price;
                let appliedPromotion = null;

                if (courseData.promotion) {
                  const currentDate = new Date();
                  const startDate = new Date(courseData.promotion.start_date);
                  const endDate = new Date(courseData.promotion.end_date);

                  if (currentDate >= startDate && currentDate <= endDate) {
                    const discount =
                      (originalPrice * courseData.promotion.discount_value) /
                      100;
                    finalPrice = originalPrice - discount;
                    appliedPromotion = courseData.promotion;
                  }
                }
                amount = finalPrice; // The amount paid for this course
              } catch (courseError) {
                console.warn(
                  `Không thể lấy thông tin khóa học cho enrollment ID ${enrollment.id}:`,
                  courseError
                );
              }
            }

            // Assuming there's a payment record directly linked to the enrollment.
            // If the backend has a separate /payment endpoint and enrollments only have paymentId,
            // you'd need to fetch payment details using enrollment.paymentId here.
            // For now, we simulate payment details based on the "completed" enrollment.
            // In a real scenario, you might have a payment record for each completed enrollment.

            // To be consistent with the backend structure (e.g., student/payment endpoint used before)
            // if `student/payment` returns direct payment objects.
            // Let's assume for a 'COMPLETED' enrollment, we can fetch its specific payment details
            // if your API supports it (e.g., `/student/payment/enrollment/{enrollmentId}`).
            // If not, we infer them from the enrollment itself.
            // For this example, let's look up the actual payment from `student/payment` if available.
            try {
              const paymentsResponse = await apiFetch("/student/payment", {
                headers: {
                  Authorization: `Bearer ${token}`,
                },
              });

              if (Array.isArray(paymentsResponse)) {
                const associatedPayment = paymentsResponse.find(
                  (p) => p.enrollment && p.enrollment.enrollId === enrollment.id
                );
                if (associatedPayment) {
                  paymentId = associatedPayment.paymentId;
                  amount = associatedPayment.amount; // Use actual payment amount
                  method = associatedPayment.method;
                  date = new Date(associatedPayment.date).toLocaleDateString(
                    "vi-VN"
                  );
                }
              }
            } catch (paymentFetchError) {
              console.warn(
                `Không thể lấy chi tiết thanh toán cho enrollment ID ${enrollment.id}:`,
                paymentFetchError
              );
              // Fallback to inferred details if direct payment fetch fails
            }

            return {
              id: paymentId, // Use actual payment ID or enrollment ID as fallback
              course: courseName,
              courseId: courseId,
              amount: amount, // This would be the actual amount paid
              method: method,
              date: date,
              courseImage: courseImage,
              enrollmentId: enrollment.id, // Keep enrollment ID for "View Course"
            };
          })
        );
        setPaymentHistory(historyWithDetails);
      } catch (err) {
        console.error("Lỗi khi lấy lịch sử giao dịch:", err);
        const errorMessage =
          err.message || "Không thể tải lịch sử giao dịch. Vui lòng thử lại.";
        if (
          errorMessage.includes("Phiên đăng nhập đã hết hạn") ||
          (err.response && err.response.status === 401)
        ) {
          Swal.fire({
            title: "Lỗi!",
            text: "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.",
            icon: "error",
            confirmButtonColor: "#e63757",
          }).then(() => {
            localStorage.removeItem("token");
            navigate("/login");
          });
        } else {
          Swal.fire({
            title: "Lỗi!",
            text: errorMessage,
            icon: "error",
            confirmButtonColor: "#e63757",
          });
          setError(errorMessage);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchPaymentData();
  }, [navigate, formatCurrency]); // Added formatCurrency to dependencies

  if (loading) {
    return (
      <div className="student-payment-history-wrapper student-loading-state">
        <div className="student-loading-spinner">
          <i className="fas fa-spinner fa-spin fa-3x"></i>
          <p>Đang tải lịch sử giao dịch của bạn...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="student-payment-history-wrapper student-error-state">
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
    );
  }

  return (
    <div className="student-payment-history-wrapper">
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
                  <th>Ảnh khóa học</th> {/* New column */}
                  <th>Số tiền</th>
                  <th>Phương thức</th>
                  <th>Ngày GD</th>
                  <th>Hành động</th>
                </tr>
              </thead>
              <tbody>
                {paymentHistory.map((item) => (
                  <tr key={item.id || item.enrollmentId}>
                    {" "}
                    {/* Use paymentId or enrollmentId as key */}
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
                      {" "}
                      {/* New column for course image */}
                      {item.courseImage ? (
                        <img
                          src={`${BASE_BACKEND_URL}/uploads/${item.courseImage}`}
                          alt={item.course}
                          className="payment-history-course-image" // Add a class for styling
                          style={{
                            width: "60px",
                            height: "auto",
                            borderRadius: "4px",
                          }}
                        />
                      ) : (
                        <div className="no-image-placeholder-sm">
                          <i className="fas fa-image"></i>
                        </div>
                      )}
                    </td>
                    <td>
                      <strong>{formatCurrency(item.amount)}</strong>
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
  );
}
