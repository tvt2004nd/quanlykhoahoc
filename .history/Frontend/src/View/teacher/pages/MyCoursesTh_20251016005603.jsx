import React, { useEffect, useState } from "react";
import { apiFetch } from "../../../utils/api.js";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";
import "./MyCourseTh.css"; // Ensure this CSS file is linked
import "@fortawesome/fontawesome-free/css/all.min.css";

const COURSE_TYPES_OPTIONS = [
  { value: "Công Nghệ Thông Tin", label: "Công Nghệ Thông Tin" },
  { value: "Toán Đại Cương", label: "Toán Đại Cương" },
  { value: "Tiếng Anh", label: "Tiếng Anh" },
  { value: "Khoa học", label: "Khoa học" },
  { value: "Nghệ thuật", label: "Nghệ thuật" },
  { value: "Triết Học", label: "Triết Học" },
  { value: "Kiến Trúc", label: "Kiến Trúc" },
  { value: "Khác", label: "Khác" },
];

const MyCourseTh = () => {
  const [courses, setCourses] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentCourse, setCurrentCourse] = useState(null);
  const [courseName, setCourseName] = useState("");
  const [courseDescription, setCourseDescription] = useState("");
  const [coursePrice, setCoursePrice] = useState(""); // This is the ORIGINAL price
  const [courseCategory, setCourseCategory] = useState(
    COURSE_TYPES_OPTIONS[0].value
  );
  const [courseImage, setCourseImage] = useState(null);
  const [courseImageUrl, setCourseImageUrl] = useState("");
  const [imagePreview, setImagePreview] = useState(null);

  // Adjusted state variables to match promotion structure more closely
  const [promotionValue, setPromotionValue] = useState(""); // Corresponds to discount_value
  const [promotionEndDate, setPromotionEndDate] = useState(""); // Corresponds to end_date
  const [promotionStartDate, setPromotionStartDate] = useState(""); // Added for start_date

  const navigate = useNavigate();

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      const data = await apiFetch("/teacher/course");
      setCourses(data);
    } catch (error) {
      console.error("Lỗi khi lấy danh sách khóa học:", error);
      Swal.fire({
        title: "Lỗi!",
        text: error.message || "Không thể tải danh sách khóa học.",
        icon: "error",
        confirmButtonColor: "#e63757",
      });
    }
  };

  const resetForm = () => {
    setCourseName("");
    setCourseDescription("");
    setCoursePrice("");
    setCourseCategory(COURSE_TYPES_OPTIONS[0].value);
    setCourseImage(null);
    setCourseImageUrl("");
    setImagePreview(null);
    setCurrentCourse(null);
    setPromotionValue(""); // Reset promotion fields
    setPromotionEndDate("");
    setPromotionStartDate(""); // Reset promotion start date
  };

  const handleAddCourseClick = () => {
    setIsEditing(false);
    resetForm();
    setShowForm(true);
  };

  const handleEditCourseClick = (course) => {
    setIsEditing(true);
    setCurrentCourse(course);
    setCourseName(course.name);
    setCourseDescription(course.description);
    setCoursePrice(course.price != null ? course.price.toString() : "");
    setCourseCategory(course.category || COURSE_TYPES_OPTIONS[0].value);
    setCourseImage(null);
    const fullImageUrl = course.image
      ? `http://localhost:8080/uploads/${course.image}`
      : null;
    setCourseImageUrl(fullImageUrl);
    setImagePreview(fullImageUrl);

    // Set promotion fields for editing, using optional chaining
    setPromotionValue(
      course.promotion?.discount_value != null
        ? course.promotion.discount_value.toString()
        : ""
    );
    setPromotionEndDate(course.promotion?.end_date || "");
    setPromotionStartDate(course.promotion?.start_date || ""); // Set promotion start date

    setShowForm(true);
  };

  const handleDeleteCourse = async (id) => {
    Swal.fire({
      title: "Bạn có chắc không?",
      text: "Bạn sẽ không thể hoàn tác thao tác này!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "Vâng, xóa nó!",
      cancelButtonText: "Hủy",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await apiFetch(`/teacher/course/${id}`, { method: "DELETE" });
          Swal.fire({
            title: "Đã xóa!",
            text: "Khóa học của bạn đã được xóa thành công.",
            icon: "success",
            confirmButtonColor: "#5624d0",
          });
          fetchCourses();
        } catch (error) {
          console.error("Lỗi khi xóa khóa học:", error);
          Swal.fire({
            title: "Lỗi!",
            text: error.message || "Không thể xóa khóa học. Vui lòng thử lại.",
            icon: "error",
            confirmButtonColor: "#e63757",
          });
        }
      }
    });
  };

  const handleSubmitCourse = async (e) => {
    e.preventDefault();

    // --- Frontend Validation ---
    if (!courseName.trim()) {
      Swal.fire({
        title: "Lỗi nhập liệu!",
        text: "Tên khóa học không được để trống.",
        icon: "warning",
        confirmButtonText: "Sửa lại",
        confirmButtonColor: "#e63757",
      });
      return;
    }
    if (!courseDescription.trim()) {
      Swal.fire({
        title: "Lỗi nhập liệu!",
        text: "Mô tả khóa học không được để trống.",
        icon: "warning",
        confirmButtonText: "Sửa lại",
        confirmButtonColor: "#e63757",
      });
      return;
    }

    const parsedPrice = parseFloat(coursePrice);
    if (isNaN(parsedPrice) || parsedPrice <= 0) {
      Swal.fire({
        title: "Lỗi nhập liệu!",
        text: "Giá gốc khóa học phải là một số dương hợp lệ.",
        icon: "warning",
        confirmButtonText: "Sửa lại",
        confirmButtonColor: "#e63757",
      });
      return;
    }
    const priceToSend = parsedPrice.toFixed(0);

    const parsedPromotionValue = parseFloat(promotionValue);
    // If promotionValue is not empty, validate it
    if (
      promotionValue !== "" &&
      (isNaN(parsedPromotionValue) ||
        parsedPromotionValue < 0 ||
        parsedPromotionValue > 100)
    ) {
      Swal.fire({
        title: "Lỗi nhập liệu!",
        text: "Giá trị khuyến mãi phải là số từ 0 đến 100.",
        icon: "warning",
        confirmButtonText: "Sửa lại",
        confirmButtonColor: "#e63757",
      });
      return;
    }

    // If there's a promotion value greater than 0, a valid start and end date must be provided
    const hasPromotionValue = promotionValue !== "" && parsedPromotionValue > 0;

    if (hasPromotionValue && (!promotionStartDate || !promotionEndDate)) {
      Swal.fire({
        title: "Lỗi nhập liệu!",
        text: "Vui lòng chọn cả ngày bắt đầu và ngày kết thúc khuyến mãi nếu có giá trị khuyến mãi.",
        icon: "warning",
        confirmButtonText: "Sửa lại",
        confirmButtonColor: "#e63757",
      });
      return;
    }

    if (hasPromotionValue) {
      const start = new Date(promotionStartDate);
      const end = new Date(promotionEndDate);
      if (start > end) {
        Swal.fire({
          title: "Lỗi nhập liệu!",
          text: "Ngày bắt đầu khuyến mãi không được sau ngày kết thúc.",
          icon: "warning",
          confirmButtonText: "Sửa lại",
          confirmButtonColor: "#e63757",
        });
        return;
      }
    }
    // --- End Frontend Validation ---

    const formData = new FormData();
    formData.append("name", courseName);
    formData.append("description", courseDescription);
    formData.append("price", priceToSend); // This is the ORIGINAL price
    formData.append("category", courseCategory);

    if (courseImage) {
      formData.append("imageCourse", courseImage);
    }

    // Append promotion data if present and valid
    if (hasPromotionValue && promotionStartDate && promotionEndDate) {
      formData.append("discount_value", parsedPromotionValue.toString());
      formData.append("start_date", promotionStartDate); // Send start date
      formData.append("end_date", promotionEndDate);
    } else {
      // If promotion is cleared or invalid, explicitly send empty for backend to remove it
      // Or send a clear indicator that no promotion is active
      formData.append("discount_value", "");
      formData.append("start_date", "");
      formData.append("end_date", "");
    }

    try {
      if (isEditing) {
        await apiFetch(`/teacher/update/course/${currentCourse.id}`, {
          method: "PUT",
          body: formData,
        });
        Swal.fire({
          title: "Cập nhật thành công!",
          text: "Khóa học của bạn đã được cập nhật.",
          icon: "success",
          confirmButtonText: "OK",
          confirmButtonColor: "#5624d0",
          timer: 2500,
          timerProgressBar: true,
        });
      } else {
        await apiFetch("/teacher/add/course", {
          method: "POST",
          body: formData,
        });
        Swal.fire({
          title: "Thêm thành công!",
          text: "Khóa học mới đã được tạo.",
          icon: "success",
          confirmButtonText: "Tuyệt vời!",
          confirmButtonColor: "#5624d0",
          timer: 2500,
          timerProgressBar: true,
        });
      }
      setShowForm(false);
      resetForm();
      fetchCourses();
    } catch (error) {
      console.error("Lỗi khi gửi khóa học:", error);
      Swal.fire({
        title: "Lỗi!",
        text: error.message || "Không thể lưu khóa học. Vui lòng thử lại.",
        icon: "error",
        confirmButtonText: "Đã hiểu",
        confirmButtonColor: "#e63757",
      });
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setCourseImage(file);
      setImagePreview(URL.createObjectURL(file));
    } else {
      setCourseImage(null);
      setImagePreview(courseImageUrl || null);
    }
  };

  const handleViewDetails = (courseId) => {
    navigate(`/teacher/course/${courseId}/lessons`);
  };

  // Helper function to format price as VND
  const formatVND = (price) => {
    if (price == null) return "N/A";
    const numPrice = parseFloat(price);
    if (isNaN(numPrice)) return "N/A";
    return numPrice.toLocaleString("vi-VN", {
      style: "currency",
      currency: "VND",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    });
  };

  // Helper function to calculate discounted price
  const getDiscountedPrice = (originalPrice, discountValue) => {
    if (
      originalPrice == null ||
      discountValue == null ||
      isNaN(originalPrice) ||
      isNaN(discountValue) ||
      parseFloat(discountValue) <= 0 ||
      parseFloat(discountValue) > 100
    ) {
      return null; // No valid discount
    }
    const discounted =
      parseFloat(originalPrice) * (1 - parseFloat(discountValue) / 100);
    return discounted.toFixed(0);
  };

  // UPDATED Helper function to check if a promotion is active
  const isPromotionActive = (promotion) => {
    if (
      promotion?.discount_value > 0 && // Check for positive discount value
      promotion?.start_date && // Check if start_date exists
      promotion?.end_date // Check if end_date exists
    ) {
      const now = new Date(); // Current time

      // Set start date to the beginning of its day (00:00:00)
      const promoStartDate = new Date(promotion.start_date);
      promoStartDate.setHours(0, 0, 0, 0);

      // Set end date to the very end of its day (23:59:59.999)
      const promoEndDate = new Date(promotion.end_date);
      promoEndDate.setHours(23, 59, 59, 999);

      // Check if the current time is within the promotion period
      return now >= promoStartDate && now <= promoEndDate;
    }
    return false;
  };

  return (
    <div className="my-course-container">
      <h1>Khóa học của tôi</h1>

      <button className="add-course-btn" onClick={handleAddCourseClick}>
        <i className="fas fa-plus-circle"></i> Thêm khóa học mới
      </button>

      {showForm && (
        <div className="course-form-modal-overlay">
          <div
            className="course-form-modal-content"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="modal-close-btn"
              onClick={() => {
                setShowForm(false);
                resetForm();
              }}
            >
              &times;
            </button>
            <h2>{isEditing ? "Chỉnh sửa Khóa học" : "Thêm Khóa học mới"}</h2>
            <form onSubmit={handleSubmitCourse}>
              <div className="form-group">
                <label htmlFor="courseName">Tên Khóa học:</label>
                <input
                  type="text"
                  id="courseName"
                  value={courseName}
                  onChange={(e) => setCourseName(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="courseDescription">Mô tả:</label>
                <textarea
                  id="courseDescription"
                  value={courseDescription}
                  onChange={(e) => setCourseDescription(e.target.value)}
                  required
                ></textarea>
              </div>
              <div className="form-group">
                <label htmlFor="coursePrice">Giá gốc (VND):</label>
                <input
                  type="number"
                  id="coursePrice"
                  value={coursePrice}
                  onChange={(e) => setCoursePrice(e.target.value)}
                  required
                  step="1000"
                  min="0"
                />
              </div>
              <div className="form-group">
                <label htmlFor="courseCategory">Loại:</label>
                <select
                  id="courseCategory"
                  value={courseCategory}
                  onChange={(e) => setCourseCategory(e.target.value)}
                  required
                >
                  {COURSE_TYPES_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Promotion Fields - Updated labels and state */}
              <div className="form-group">
                <label htmlFor="promotionValue">Giá trị Khuyến mãi (%):</label>
                <input
                  type="number"
                  id="promotionValue"
                  value={promotionValue}
                  onChange={(e) => setPromotionValue(e.target.value)}
                  min="0"
                  max="100"
                  placeholder="VD: 25 (cho 25% giảm giá). Để trống để xóa khuyến mãi."
                />
              </div>
              <div className="form-group">
                <label htmlFor="promotionStartDate">
                  Ngày bắt đầu Khuyến mãi:
                </label>
                <input
                  type="date"
                  id="promotionStartDate"
                  value={promotionStartDate}
                  onChange={(e) => setPromotionStartDate(e.target.value)}
                  min={new Date().toISOString().split("T")[0]} // Disable past dates for start
                />
              </div>
              <div className="form-group">
                <label htmlFor="promotionEndDate">
                  Ngày kết thúc Khuyến mãi:
                </label>
                <input
                  type="date"
                  id="promotionEndDate"
                  value={promotionEndDate}
                  onChange={(e) => setPromotionEndDate(e.target.value)}
                  min={new Date().toISOString().split("T")[0]} // Disable past dates for end
                />
              </div>

              <div className="form-group">
                <label htmlFor="courseImage">Ảnh Khóa học:</label>
                <input
                  type="file"
                  id="courseImage"
                  accept="image/*"
                  onChange={handleImageChange}
                />
                {imagePreview && (
                  <img
                    src={imagePreview}
                    alt="Ảnh xem trước"
                    className="image-preview"
                  />
                )}
              </div>
              <div className="form-actions">
                <button type="submit">
                  {isEditing ? "Cập nhật Khóa học" : "Tạo Khóa học"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    resetForm();
                  }}
                >
                  Hủy
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {courses.length === 0 ? (
        <p className="no-courses-message">
          Không tìm thấy khóa học nào. Hãy thêm một khóa học mới!
        </p>
      ) : (
        <div className="course-list">
          {courses.map((course) => {
            const activePromotion = isPromotionActive(course.promotion);
            const currentDisplayPrice = activePromotion
              ? getDiscountedPrice(
                  course.price,
                  course.promotion.discount_value
                )
              : course.price; // If no active promotion, display price is original price

            return (
              <div key={course.id} className="course-card">
                {activePromotion && (
                  <div className="discount-badge">
                    -{course.promotion.discount_value}%
                  </div>
                )}
                {course.image && (
                  <img
                    src={`http://localhost:8080/uploads/${course.image}`}
                    alt={course.name}
                    className="course-card-image"
                  />
                )}
                <div className="course-card-content">
                  <h3>{course.name}</h3>
                  <p className="course-category">
                    <strong>Loại:</strong> {course.category}
                  </p>
                  <div className="course-price-info">
                    {/* Luôn hiển thị Giá gốc, có thể gạch bỏ hoặc không */}
                    <p className="original-price-label">
                      Giá gốc:{" "}
                      {activePromotion ? (
                        <del>{formatVND(course.price)}</del>
                      ) : (
                        <span>{formatVND(course.price)}</span> // Không gạch bỏ
                      )}
                    </p>
                    {/* Luôn hiển thị Giá ưu đãi, nếu không có khuyến mãi thì là giá gốc */}
                    <p className="discounted-price-label">
                      Giá ưu đãi:{" "}
                      <strong>{formatVND(currentDisplayPrice)}</strong>
                    </p>

                    {/* Chỉ hiển thị ngày kết thúc nếu có khuyến mãi đang hoạt động */}
                    {activePromotion && course.promotion.end_date && (
                      <p className="promotion-end-date">
                        Kết thúc:{" "}
                        {new Date(course.promotion.end_date).toLocaleDateString(
                          "vi-VN"
                        )}
                      </p>
                    )}
                  </div>
                  <p className="course-status">
                    <strong>Trạng thái:</strong> {course.status}
                  </p>
                  <div className="course-card-actions">
                    <button onClick={() => handleViewDetails(course.id)}>
                      <i className="fas fa-eye"></i> Xem chi tiết
                    </button>
                    <button onClick={() => handleEditCourseClick(course)}>
                      <i className="fas fa-edit"></i> Sửa
                    </button>
                    <button
                      className="delete-btn"
                      onClick={() => handleDeleteCourse(course.id)}
                    >
                      <i className="fas fa-trash-alt"></i> Xóa
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MyCourseTh;
