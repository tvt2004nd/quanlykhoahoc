import React, { useState, useEffect, useCallback } from "react";
// Assuming apiFetch is correctly implemented in this path
import { apiFetch } from "../../../utils/api.js";
import Swal from "sweetalert2";
import "./Cart.css"; // Ensure you have this CSS file and it's up-to-date with my previous suggestion

export default function Cart() {
  const [pendingEnrollments, setPendingEnrollments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null); // New state for error handling
  const token = localStorage.getItem("token");

  // --- Configuration ---
  const BASE_BACKEND_URL = "http://localhost:8080";

  // Memoized function for fetching enrollments to prevent unnecessary re-creations
  const fetchPendingEnrollments = useCallback(async () => {
    setIsLoading(true);
    setError(null); // Clear previous errors
    console.log("--- Starting fetchPendingEnrollments ---");
    console.log("Current token found:", !!token);
    // fetchPendingEnrollments; // This line is not needed, it's a recursive call. Remove it.
    if (!token) {
      setIsLoading(false);
      console.log("No token found, skipping API calls.");
      return;
    }

    try {
      console.log("Attempting to fetch /student/enrollment...");

      const allEnrollmentsResponse = await apiFetch("/student/enrollment", {
        headers: { Authorization: `Bearer ${token}` },
      });

      // Đảm bảo dữ liệu là mảng
      if (!Array.isArray(allEnrollmentsResponse)) {
        throw new Error(
          "Dữ liệu trả về từ /student/enrollment không phải mảng. Vui lòng kiểm tra API."
        );
      }

      console.log("Raw enrollments data:", allEnrollmentsResponse);
      console.log(
        "Statuses:",
        allEnrollmentsResponse.map((e) => e.status)
      );

      // ✅ Lọc các đơn PENDING an toàn hơn - REMOVED e.course checks here
      // The `course` property will be fetched and added in the next `map` step.
      const pendingEnrollmentsFiltered = allEnrollmentsResponse.filter(
        (e) => e.status && e.status.trim().toUpperCase() === "PENDING"
      );

      console.log("Filtered pending enrollments:", pendingEnrollmentsFiltered);

      if (pendingEnrollmentsFiltered.length === 0) {
        console.warn("⚠️ Không có đơn PENDING nào.");
        setPendingEnrollments([]); // clear state
        return;
      }

      // ✅ Lấy thêm chi tiết khóa học & giáo viên
      const enrollmentsWithDetails = await Promise.all(
        pendingEnrollmentsFiltered.map(async (enroll) => {
          // --- IMPORTANT: The Enrollment object from /student/enrollment
          // --- does not contain the full 'course' object initially.
          // --- It likely only has `enroll.course.id` or no `course` at all at this point,
          // --- depending on your Spring Boot JSON serialization.
          // --- We need to fetch the course details based on the enroll.courseId or enroll.id
          // --- It appears your backend `EnrollmentService`'s `getEnrollmentForStudent()`
          // --- returns `Enrollments` objects where `course` is present (due to `@ManyToOne`),
          // --- but `course.id` itself might be the only thing serialized if `JsonBackReference`
          // --- is used without eagerly fetching or a custom serializer.
          // --- Based on your console output, `course` is missing entirely in the initial `allEnrollmentsResponse`.

          // Assuming the `Enrollments` object returned by `/student/enrollment`
          // has a `courseId` field or that the `id` of the enrollment is actually the course ID.
          // Your console log shows `id: 1` as the enrollment ID.
          // You need to ensure your `Enrollments` domain object properly exposes `course.id`
          // or a direct `courseId` field in the JSON response from `/student/enrollment`.

          // Let's assume the enrollment object *should* contain `enroll.course.id`
          // even if the full course object isn't present initially.
          // If not, you might need to adjust your Spring Boot `Enrollments` serialization
          // or use the `id` field from the raw enrollment object if that refers to the course ID.

          // From your `Enrollments` domain model:
          // @ManyToOne(fetch = FetchType.LAZY)
          // @JsonBackReference(value="course-enrollment")
          // @JoinColumn(name="course_id", nullable=false)
          // private Courses course;
          //
          // `JsonBackReference` typically means it won't be serialized to avoid infinite recursion.
          // So, the raw enrollment from `/student/enrollment` likely WON'T have the `course` object.
          // We need the `courseId` from somewhere.
          //
          // If your `Enrollments` object has a `courseId` field in its DTO or is directly serialized, use that.
          // If not, we have to assume that the `Enrollments` object at least has a way to get the course ID.
          // Let's adjust the backend for this, but for now, we'll try to retrieve `enroll.course?.id`
          // from the `enroll` object in case it *is* there, or if not, you need to ensure your API returns it.

          // === TEMPORARY ASSUMPTION: The backend should ideally return at least `courseId` within the enrollment object.
          // === If it doesn't, you need to modify your Spring Boot `EnrollmentController` or `EnrollmentService`
          // === to include `course.id` in the returned `Enrollments` list.
          // For example, in your `EnrollmentController`'s `getAllEnrollmentForStudent`,
          // if using DTOs, ensure `courseId` is mapped.
          // If direct entity, make sure `@JsonBackReference` isn't completely hiding it.
          // A simple fix in Spring Boot could be to add a transient `getCourseId()` method to `Enrollments`
          // and annotate it with `@JsonProperty`.

          // Let's assume for now that `enroll.course.id` will eventually become available.
          // If the raw data truly doesn't have `e.course` at all, then `enroll.course?.id` will be `undefined`.
          // Based on your previous working setup, it *should* eventually have `course.id` once fully serialized.

          // If your Enrollment model truly doesn't serialize the course ID, you might need to:
          // 1. Add a direct `Integer courseId` field to your `Enrollments` entity/DTO and populate it.
          // 2. Or, create a DTO for `Enrollments` that explicitly includes `course.id`.

          // For the frontend, let's make it robust. We will try to get the `courseId` from the `enroll` object.
          // If `enroll.course` is null/undefined, this will fail.
          // It's possible the backend is returning `{id: 1, ...}` but the `course` association is not being serialized *at all*.
          // Let's re-examine your backend `Enrollment` entity and controller.

          // Back to the frontend for now:
          // Based on `Raw enrollments data: [{…}]0: {id: 1, date: '2025-10-17', status: 'PENDING', payment: null}`
          // The `course` object is MISSING entirely.
          // This means the `map` operation `enroll.course.id` will cause an error!

          // *** CRITICAL BACKEND ADJUSTMENT NEEDED ***
          // In your `Enrollments` entity, `private Courses course;` is annotated with `@JsonBackReference(value="course-enrollment")`.
          // This annotation prevents the `course` object from being serialized when `Enrollments` is returned,
          // to avoid infinite recursion (Enrollment -> Course -> Enrollments -> ...).
          // You need to explicitly include the `courseId` in the `Enrollments` JSON response.
          //
          // Add a DTO for Enrollments or adjust the entity with `@JsonProperty` for `courseId`:
          // Example `Enrollments` entity adjustment (if you don't want a DTO):
          /*
          public class Enrollments {
              // ... existing fields
              @ManyToOne(fetch = FetchType.LAZY)
              @JsonBackReference(value="course-enrollment")
              @JoinColumn(name="course_id", nullable=false)
              private Courses course;

              // Add this getter
              @JsonProperty("courseId") // This will serialize course.id as "courseId" in the JSON
              public Integer getCourseId() {
                  return course != null ? course.getId() : null;
              }
              // ... rest of entity
          }
          */
          // After this backend change, `allEnrollmentsResponse` will have a `courseId` field.

          // Assuming the backend is fixed to return `enroll.courseId`
          const courseId = enroll.courseId; // Use the new `courseId` property from the backend
          if (!courseId) {
            console.error(`Enrollment ID ${enroll.id} is missing a courseId.`);
            return {
              ...enroll,
              course: {
                id: null,
                name: "Khóa học không xác định (lỗi dữ liệu)",
                price: 0,
                image: null,
                teacherName: "Không xác định",
              },
            };
          }

          console.log(`Fetching details for course ID: ${courseId}`);

          try {
            // Course details
            const courseDetails = await apiFetch(
              `/student/course/${courseId}`,
              {
                headers: { Authorization: `Bearer ${token}` },
              }
            );
            console.log(`Course details for ${courseId}:`, courseDetails);

            // Teacher info
            let teacherName = "Đang cập nhật";
            const teacherResponse = await apiFetch(
              `/student/course/teacher/${courseId}`,
              { headers: { Authorization: `Bearer ${token}` } }
            );

            if (teacherResponse?.name) {
              teacherName = teacherResponse.name;
            } else {
              console.warn(
                `Không tìm thấy tên giáo viên cho courseId=${courseId}. Response:`,
                teacherResponse
              );
            }

            return {
              ...enroll,
              course: {
                ...courseDetails,
                teacherName,
              },
            };
          } catch (error) {
            console.error(
              `Lỗi khi lấy chi tiết cho enrollment ID=${enroll.id}, Course ID=${courseId}:`,
              error
            );
            return {
              ...enroll,
              course: {
                id: courseId, // Still include the ID if available
                name: "Khóa học không tồn tại hoặc lỗi tải",
                price: 0,
                image: null,
                teacherName: "Không xác định",
              },
            };
          }
        })
      );

      // ✅ Cập nhật state cuối cùng
      setPendingEnrollments(enrollmentsWithDetails);
      console.log("✅ Hoàn tất fetchPendingEnrollments.");
    } catch (err) {
      console.error("Lỗi tổng quát khi tải giỏ hàng:", err);
      setError(err.message || "Không thể tải giỏ hàng của bạn.");
      Swal.fire(
        "Lỗi!",
        err.message || "Không thể tải giỏ hàng của bạn.",
        "error"
      );
    } finally {
      setIsLoading(false);
      console.log("--- Finished fetchPendingEnrollments ---");
    }
  }, [token]); // Dependency array

  useEffect(() => {
    if (!token) {
      // Show login warning immediately if no token is present
      Swal.fire({
        title: "Bạn chưa đăng nhập!",
        text: "Vui lòng đăng nhập để xem giỏ hàng.",
        icon: "warning",
        confirmButtonColor: "#5624d0",
      });
      setIsLoading(false); // Stop loading animation
      return;
    }
    fetchPendingEnrollments(); // Fetch data if token exists
  }, [token, fetchPendingEnrollments]); // Dependency array

  const subtotal = pendingEnrollments.reduce(
    (sum, enroll) => sum + parseFloat(enroll.course?.price || 0),
    0
  );

  const handleCancelEnrollment = async (enrollId, courseName) => {
    const result = await Swal.fire({
      title: "Bạn chắc chắn?",
      text: `Bạn muốn hủy đăng ký khóa học "${courseName}"?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Đồng ý hủy",
      cancelButtonText: "Không",
    });

    if (result.isConfirmed) {
      console.log(`Attempting to cancel enrollment ID: ${enrollId}`);
      try {
        await apiFetch(`/student/cancel/enrollment/${enrollId}`, {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
        });
        console.log(`Enrollment ID ${enrollId} successfully cancelled.`);

        Swal.fire("Đã hủy!", "Đơn đăng ký của bạn đã được hủy.", "success");

        fetchPendingEnrollments(); // Reload the list after cancellation
        window.dispatchEvent(new Event("cartUpdated")); // Trigger event for Header (if it listens)
      } catch (err) {
        console.error("Lỗi khi hủy đơn đăng ký:", err);
        Swal.fire(
          "Lỗi!",
          err.message || "Không thể hủy đơn đăng ký. Vui lòng thử lại.",
          "error"
        );
      }
    }
  };

  const handleCheckoutAll = async () => {
    Swal.fire({
      title: `Thanh toán tổng cộng ${subtotal.toLocaleString("vi-VN", {
        style: "currency",
        currency: "VND",
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      })}`,
      text: "Chức năng thanh toán đang được phát triển. Bạn sẽ được chuyển hướng đến trang thanh toán trong tương lai.",
      icon: "info",
      confirmButtonColor: "#5624d0",
    });
    // In a real application, you would make an API call here to initiate the payment process,
    // potentially sending all pending enrollments to the backend for final confirmation and payment gateway redirection.
    console.log("Checkout initiated (placeholder). Total:", subtotal);
  };

  // --- Render Logic ---

  if (isLoading) {
    return (
      <div className="loading-container">
        <i className="fas fa-spinner fa-spin fa-3x"></i>
        <p>Đang tải giỏ hàng...</p>
      </div>
    );
  }

  // Display error if fetching failed AFTER loading
  if (error) {
    return (
      <div className="cart-page-container">
        <h1 className="page-title">🛒 Đơn Hàng Chờ Thanh Toán</h1>
        <div className="empty-cart-message error-message-box">
          <i className="fas fa-exclamation-circle fa-5x"></i>
          <p className="error-text">Đã xảy ra lỗi khi tải giỏ hàng: {error}</p>
          <button
            onClick={fetchPendingEnrollments}
            className="retry-btn modern-action-btn"
          >
            Thử lại
          </button>
        </div>
      </div>
    );
  }

  // Display message if no token is found (only when not loading and no other errors)
  if (!token) {
    return (
      <div className="cart-page-container">
        <h1 className="page-title">🛒 Đơn Hàng Chờ Thanh Toán</h1>
        <div className="empty-cart-message">
          <i className="fas fa-shopping-cart fa-5x"></i>
          <p>Bạn chưa đăng nhập. Vui lòng đăng nhập để xem giỏ hàng.</p>
          {/* Optionally add a login button here */}
        </div>
      </div>
    );
  }

  return (
    <div className="cart-page-container">
      <h1 className="page-title">🛒 Đơn Hàng Chờ Thanh Toán</h1>

      {pendingEnrollments.length === 0 ? (
        <div className="empty-cart-message">
          <i className="fas fa-shopping-cart fa-5x"></i>
          <p>
            Giỏ hàng của bạn đang trống. Hãy quay lại trang chủ để tìm khóa học!
          </p>
          <p>
            <a href="/" className="browse-courses-link">
              Tìm kiếm khóa học ngay!
            </a>
          </p>
        </div>
      ) : (
        <div className="cart-layout">
          <div className="cart-items-list">
            <h2>{pendingEnrollments.length} khóa học trong giỏ hàng</h2>
            {pendingEnrollments.map((enroll) => (
              <div key={enroll.id} className="cart-item-card">
                {" "}
                {/* Changed key to enroll.id */}
                {enroll.course?.image ? (
                  <img
                    // Dynamic image path using BASE_BACKEND_URL
                    src={`${BASE_BACKEND_URL}/uploads/${enroll.course.image}`}
                    alt={enroll.course.name || "Course Image"}
                    className="cart-item-image"
                  />
                ) : (
                  <div className="cart-item-no-image-placeholder">
                    <i className="fas fa-image"></i>
                    <span>Không có ảnh</span>
                  </div>
                )}
                <div className="cart-item-details">
                  <h3>
                    {enroll.course?.name || "Tên khóa học không xác định"}
                  </h3>
                  <p>
                    Giáo viên:{" "}
                    <strong>
                      {enroll.course?.teacherName || "Đang cập nhật"}
                    </strong>
                  </p>
                  <p>
                    Giá:{" "}
                    <strong>
                      {(enroll.course?.price || 0).toLocaleString("vi-VN", {
                        style: "currency",
                        currency: "VND",
                        minimumFractionDigits: 0,
                        maximumFractionDigits: 0,
                      })}
                    </strong>
                  </p>
                  <p>
                    Ngày đăng ký:{" "}
                    {enroll.date
                      ? new Date(enroll.date).toLocaleDateString("vi-VN")
                      : "Không xác định"}
                  </p>
                </div>
                <button
                  onClick={
                    () => handleCancelEnrollment(enroll.id, enroll.course?.name) // Changed to enroll.id
                  }
                  className="remove-btn"
                >
                  <i className="fas fa-trash-alt"></i> Hủy
                </button>
              </div>
            ))}
          </div>

          <div className="cart-summary-card">
            <h2>Tóm tắt đơn hàng</h2>
            <div className="summary-line">
              <span>Tổng cộng ({pendingEnrollments.length} khóa học):</span>
              <strong>
                {subtotal.toLocaleString("vi-VN", {
                  style: "currency",
                  currency: "VND",
                  minimumFractionDigits: 0,
                  maximumFractionDigits: 0,
                })}
              </strong>
            </div>
            <button
              onClick={handleCheckoutAll}
              className="modern-action-btn checkout-btn"
            >
              Tiến hành thanh toán
            </button>
            <p className="summary-note">
              Bạn có thể hủy các khóa học riêng lẻ nếu muốn.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
