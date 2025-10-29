import React, { useEffect, useState, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiFetch } from "../../../utils/api";
import "@fortawesome/fontawesome-free/css/all.min.css";
import "./PaymentHistorySV.css";
import Swal from "sweetalert2";

export default function PaymentHistory() {
  const navigate = useNavigate();
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [paymentHistory, setPaymentHistory] = useState([]);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [loading, setLoading] = useState(true);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [error, setError] = useState(null);

  const BASE_BACKEND_URL = "http://localhost:8080";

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
      console.log("--- Bắt đầu fetchPaymentData ---");
      setLoading(true);
      setError(null);
      const token = localStorage.getItem("token");
      console.log("Token hiện có:", token ? "Đã có" : "Không có");

      if (!token) {
        setError("Bạn cần đăng nhập để xem lịch sử giao dịch.");
        setLoading(false);
        console.warn("Không tìm thấy token, chuyển hướng đến /login");
        navigate("/login");
        return;
      }

      try {
        console.log("Fetching all enrollments from /student/enrollment...");
        const allEnrollmentsResponse = await apiFetch("/student/enrollment", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        console.log(
          "Dữ liệu trả về từ /student/enrollment:",
          allEnrollmentsResponse
        );

        if (!Array.isArray(allEnrollmentsResponse)) {
          throw new Error(
            "Dữ liệu trả về từ /student/enrollment không phải mảng."
          );
        }

        const completedEnrollments = allEnrollmentsResponse.filter(
          (e) => e.status && e.status.trim().toUpperCase() === "COMPLETED"
        );
        console.log(
          "Các khóa học đã hoàn thành (COMPLETED):",
          completedEnrollments
        );

        if (completedEnrollments.length === 0) {
          console.log("Không tìm thấy khóa học đã hoàn thành nào.");
          setPaymentHistory([]);
          setLoading(false);
          return;
        }

        // Fetch ALL payments once to use for matching
        console.log("Fetching ALL payment details from /student/payment...");
        let allPayments = [];
        try {
          const paymentsResponse = await apiFetch("/student/payment", {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });
          console.log("Dữ liệu trả về từ /student/payment:", paymentsResponse);
          if (Array.isArray(paymentsResponse)) {
            allPayments = paymentsResponse;
          } else {
            console.warn(
              "Dữ liệu trả về từ /student/payment không phải là một mảng."
            );
          }
        } catch (paymentFetchError) {
          console.error(
            "LỖI: Không thể lấy tất cả chi tiết thanh toán:",
            paymentFetchError
          );
          Swal.fire({
            title: "Lỗi!",
            text: "Không thể tải chi tiết thanh toán. Vui lòng thử lại.",
            icon: "error",
            confirmButtonColor: "#e63757",
          });
          setError("Không thể tải chi tiết thanh toán."); // Set error state
          setLoading(false);
          return;
        }

        const historyWithDetails = await Promise.all(
          completedEnrollments.map(async (enrollment) => {
            console.log(`--- Xử lý enrollment ID: ${enrollment.id} ---`);
            let courseName = "Không tìm thấy khóa học";
            let courseId = enrollment.courseId;
            let amount = 0; // Sẽ được cập nhật bằng finalPrice từ khóa học
            let method = "Không xác định"; // Default, sẽ được cập nhật từ payment nếu tìm thấy
            let date = enrollment.date // Sử dụng enrollment date ban đầu
              ? new Date(enrollment.date).toLocaleDateString("vi-VN")
              : "N/A";
            let paymentId = "N/A";
            let courseImage = null;

            console.log("Enrollment ban đầu:", enrollment);

            // --- Lấy thông tin khóa học để có giá và ảnh ---
            if (courseId) {
              console.log(`Fetching course details for course ID: ${courseId}`);
              try {
                const courseData = await apiFetch(
                  `/student/course/${courseId}`,
                  {
                    headers: { Authorization: `Bearer ${token}` },
                  }
                );
                console.log("Dữ liệu khóa học:", courseData);
                courseName = courseData.name;
                courseImage = courseData.image;

                let originalPrice = courseData.price;
                let finalPrice = courseData.price;

                if (courseData.promotion) {
                  const currentDate = new Date();
                  const startDate = new Date(courseData.promotion.start_date);
                  const endDate = new Date(courseData.promotion.end_date);
                  console.log(
                    `Có khuyến mãi. Ngày hiện tại: ${currentDate.toLocaleDateString()}, Bắt đầu: ${startDate.toLocaleDateString()}, Kết thúc: ${endDate.toLocaleDateString()}`
                  );

                  if (currentDate >= startDate && currentDate <= endDate) {
                    const discount =
                      (originalPrice * courseData.promotion.discount_value) /
                      100;
                    finalPrice = originalPrice - discount;
                    console.log(
                      `Khóa học đang trong thời gian khuyến mãi. Giá gốc: ${originalPrice}, Giảm giá: ${courseData.promotion.discount_value}%, Giá cuối: ${finalPrice}`
                    );
                  } else {
                    console.log("Khuyến mãi đã hết hạn hoặc chưa bắt đầu.");
                  }
                } else {
                  console.log("Không có khuyến mãi cho khóa học này.");
                }
                amount = finalPrice; // Gán giá khóa học đã tính khuyến mãi
              } catch (courseError) {
                console.warn(
                  `LỖI: Không thể lấy thông tin khóa học cho enrollment ID ${enrollment.id} (Course ID: ${courseId}):`,
                  courseError
                );
              }
            } else {
              console.log("Enrollment không có Course ID.");
            }

            // --- Tìm chi tiết thanh toán dựa trên amount và date ---
            // Chuyển đổi enrollment.date sang định dạng Date để so sánh
            const enrollmentDateObj = enrollment.date
              ? new Date(enrollment.date)
              : null;
            const enrollmentAmount = amount; // Sử dụng amount đã tính từ khóa học (có khuyến mãi)

            console.log(
              `Đang cố gắng tìm thanh toán cho enrollment ID ${
                enrollment.id
              } với Amount: ${enrollmentAmount}, Date: ${
                enrollmentDateObj
                  ? enrollmentDateObj.toLocaleDateString("en-US")
                  : "N/A"
              }`
            );

            // Logic tìm kiếm thanh toán: Tìm một payment có amount khớp và ngày gần đúng
            const associatedPayment = allPayments.find((p) => {
              const paymentDateObj = p.date ? new Date(p.date) : null;
              // parseFloat để đảm bảo so sánh số, tránh lỗi với kiểu dữ liệu string
              const amountsMatch =
                parseFloat(p.amount) === parseFloat(enrollmentAmount);

              let datesMatch = false;
              if (enrollmentDateObj && paymentDateObj) {
                // So sánh ngày (chỉ ngày, tháng, năm)
                datesMatch =
                  enrollmentDateObj.toDateString() ===
                  paymentDateObj.toDateString();
              } else if (!enrollmentDateObj && !paymentDateObj) {
                datesMatch = true; // Nếu cả hai đều không có ngày, coi như khớp (cảnh báo: ít khi xảy ra)
              }

              console.log(
                `  - So sánh Payment ID ${p.id}: Amount (${
                  p.amount
                } vs ${enrollmentAmount}) = ${amountsMatch}, Date (${
                  paymentDateObj
                    ? paymentDateObj.toLocaleDateString("en-US")
                    : "N/A"
                } vs ${
                  enrollmentDateObj
                    ? enrollmentDateObj.toLocaleDateString("en-US")
                    : "N/A"
                }) = ${datesMatch}`
              );
              return amountsMatch && datesMatch;
            });

            console.log(
              `Tìm thấy thanh toán liên quan cho enrollment ID ${enrollment.id}:`,
              associatedPayment
            );

            if (associatedPayment) {
              paymentId = associatedPayment.id;
              // amount = associatedPayment.amount; // Giữ nguyên amount đã tính từ khóa học
              method = associatedPayment.method; // Gán phương thức từ payment
              date = new Date(associatedPayment.date).toLocaleDateString(
                // Cập nhật ngày từ payment
                "vi-VN"
              );
              console.log(
                `Đã cập nhật chi tiết từ thanh toán (dựa trên amount/date): ID=${paymentId}, Amount=${enrollmentAmount}, Method=${method}, Date=${date}`
              );
            } else {
              console.warn(
                `KHÔNG TÌM THẤY thanh toán liên quan (dựa trên amount/date) cho enrollment ID ${enrollment.id}. Giữ nguyên giá trị mặc định.`
              );
            }

            const paymentItem = {
              id: paymentId,
              course: courseName,
              courseId: courseId,
              amount: enrollmentAmount, // Sử dụng số tiền đã tính từ khóa học
              method: method,
              date: date,
              courseImage: courseImage,
              enrollmentId: enrollment.id,
            };
            console.log(
              `Hoàn thành xử lý enrollment ID ${enrollment.id}. Kết quả:`,
              paymentItem
            );
            return paymentItem;
          })
        );
        setPaymentHistory(historyWithDetails);
        console.log("--- Đã cập nhật paymentHistory ---", historyWithDetails);
      } catch (err) {
        console.error("LỖI TỔNG QUAN khi lấy lịch sử giao dịch:", err);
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
        console.log("--- Kết thúc fetchPaymentData (Loading = false) ---");
      }
    };

    fetchPaymentData();
  }, [navigate, formatCurrency]); // Thêm formatCurrency vào dependency array

  if (loading) {
    return (
      <div className="student-payment-history-wrapper student-payment-history-loading-state">
        <div className="student-payment-history-loading-spinner">
          <i className="fas fa-spinner fa-spin fa-3x"></i>
          <p>Đang tải lịch sử giao dịch của bạn...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="student-payment-history-wrapper student-payment-history-error-state">
        <h1 className="student-payment-history-page-title">
          <i className="fas fa-hand-holding-usd"></i> Lịch sử Giao dịch
        </h1>
        <div className="student-payment-history-error-message-box">
          <i className="fas fa-exclamation-triangle fa-2x"></i>
          <p>{error}</p>
          {error.includes("đăng nhập lại") && (
            <button
              className="student-payment-history-btn-primary"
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
      <header className="student-payment-history-hero">
        <div className="student-payment-history-hero-content">
          <h1 className="student-payment-history-hero-title">
            Lịch sử Giao dịch
          </h1>
          <p className="student-payment-history-hero-subtitle">
            Xem lại tất cả các giao dịch đã thực hiện để mua khóa học.
          </p>
        </div>
      </header>

      <div className="student-payment-history-container">
        <h1 className="student-payment-history-page-title">
          <i className="fas fa-history"></i> Chi tiết Giao dịch
        </h1>
        {paymentHistory.length === 0 ? (
          <div className="student-payment-history-no-history-message">
            <i className="fas fa-money-bill-alt fa-5x"></i>
            <h2>Bạn chưa có giao dịch nào.</h2>
            <p>Hãy đăng ký khóa học và bắt đầu hành trình học tập của bạn!</p>
            <Link to="/" className="student-payment-history-browse-courses-btn">
              <i className="fas fa-search"></i> Khám phá khóa học
            </Link>
          </div>
        ) : (
          <div className="student-payment-history-table-responsive">
            <table className="student-payment-history-data-table">
              <thead>
                <tr>
                  <th>Khóa học</th>
                  <th>Ảnh khóa học</th>
                  <th>Số tiền</th>
                  <th>Phương thức</th>
                  <th>Ngày GD</th>
                  <th>Hành động</th>
                </tr>
              </thead>
              <tbody>
                {paymentHistory.map((item) => (
                  <tr key={item.id || item.enrollmentId}>
                    <td>
                      {item.courseId ? (
                        <Link
                          to={`/student/course/${item.courseId}`}
                          className="student-payment-history-table-link"
                        >
                          {item.course}
                        </Link>
                      ) : (
                        item.course
                      )}
                    </td>
                    <td>
                      {item.courseImage ? (
                        <img
                          src={`${BASE_BACKEND_URL}/uploads/${item.courseImage}`}
                          alt={item.course}
                          className="student-payment-history-course-image"
                          style={{
                            width: "60px",
                            height: "auto",
                            borderRadius: "4px",
                          }}
                        />
                      ) : (
                        <div className="student-payment-history-no-image-placeholder-sm">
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
                          className="student-payment-history-btn-view-course"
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
