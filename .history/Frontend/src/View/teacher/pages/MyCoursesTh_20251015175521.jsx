import React, { useEffect, useState } from "react";
import { apiFetch } from "../../../utils/api.js";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";
import "./MyCourseTh.css";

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
  const [coursePrice, setCoursePrice] = useState("");
  const [courseCategory, setCourseCategory] = useState(
    COURSE_TYPES_OPTIONS[0].value
  );
  const [courseImage, setCourseImage] = useState(null);
  const [courseImageUrl, setCourseImageUrl] = useState("");
  const [imagePreview, setImagePreview] = useState(null);

  // New state for Promotion Form
  const [showPromotionForm, setShowPromotionForm] = useState(false);
  const [currentPromotionCourse, setCurrentPromotionCourse] = useState(null); // Stores the course for which promotion is being added/edited
  const [promotionDiscountValue, setPromotionDiscountValue] = useState("");
  const [promotionStartDate, setPromotionStartDate] = useState("");
  const [promotionEndDate, setPromotionEndDate] = useState("");
  const [isEditingPromotion, setIsEditingPromotion] = useState(false); // To distinguish between add/edit promotion

  const navigate = useNavigate();

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      // Assuming your /teacher/course endpoint now returns courses with their active promotions
      // If not, you might need a separate endpoint to fetch promotions for each course or all promotions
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

  const resetCourseForm = () => {
    setCourseName("");
    setCourseDescription("");
    setCoursePrice("");
    setCourseCategory(COURSE_TYPES_OPTIONS[0].value);
    setCourseImage(null);
    setCourseImageUrl("");
    setImagePreview(null);
    setCurrentCourse(null);
  };

  // Reset promotion form fields
  const resetPromotionForm = () => {
    setPromotionDiscountValue("");
    setPromotionStartDate("");
    setPromotionEndDate("");
    setCurrentPromotionCourse(null);
    setIsEditingPromotion(false);
  };

  const handleAddCourseClick = () => {
    setIsEditing(false);
    resetCourseForm();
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
        text: "Giá khóa học phải là một số dương hợp lệ.",
        icon: "warning",
        confirmButtonText: "Sửa lại",
        confirmButtonColor: "#e63757",
      });
      return;
    }
    const priceToSend = parsedPrice.toFixed(0);

    const formData = new FormData();
    formData.append("name", courseName);
    formData.append("description", courseDescription);
    formData.append("price", priceToSend);
    formData.append("category", courseCategory);

    if (courseImage) {
      formData.append("imageCourse", courseImage);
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
      resetCourseForm();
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
      setImagePreview(courseImageUrl);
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

  // --- PROMOTION FUNCTIONS ---
  const handleAddPromotionClick = (course) => {
    setCurrentPromotionCourse(course);
    setIsEditingPromotion(false);
    resetPromotionForm(); // Clear form if switching course or adding new
    setShowPromotionForm(true);

    // If the course already has a promotion, pre-fill the form for editing
    if (course.promotion) {
      setIsEditingPromotion(true);
      setPromotionDiscountValue(course.promotion.discount_value);
      // Format dates to YYYY-MM-DD for input type="date"
      setPromotionStartDate(
        course.promotion.start_date
          ? new Date(course.promotion.start_date).toISOString().split("T")[0]
          : ""
      );
      setPromotionEndDate(
        course.promotion.end_date
          ? new Date(course.promotion.end_date).toISOString().split("T")[0]
          : ""
      );
    }
  };

  const handleSubmitPromotion = async (e) => {
    e.preventDefault();

    if (!currentPromotionCourse) {
      Swal.fire({
        title: "Lỗi!",
        text: "Không có khóa học nào được chọn để thêm khuyến mãi.",
        icon: "error",
        confirmButtonColor: "#e63757",
      });
      return;
    }

    const discount = parseFloat(promotionDiscountValue);
    if (isNaN(discount) || discount <= 0 || discount > 100) {
      Swal.fire({
        title: "Lỗi nhập liệu!",
        text: "Giá trị khuyến mãi phải là một số dương từ 1 đến 100.",
        icon: "warning",
        confirmButtonText: "Sửa lại",
        confirmButtonColor: "#e63757",
      });
      return;
    }

    if (!promotionStartDate || !promotionEndDate) {
      Swal.fire({
        title: "Lỗi nhập liệu!",
        text: "Ngày bắt đầu và ngày kết thúc khuyến mãi không được để trống.",
        icon: "warning",
        confirmButtonText: "Sửa lại",
        confirmButtonColor: "#e63757",
      });
      return;
    }

    if (new Date(promotionStartDate) >= new Date(promotionEndDate)) {
      Swal.fire({
        title: "Lỗi nhập liệu!",
        text: "Ngày kết thúc phải sau ngày bắt đầu.",
        icon: "warning",
        confirmButtonText: "Sửa lại",
        confirmButtonColor: "#e63757",
      });
      return;
    }

    const promotionData = {
      discount_value: discount,
      start_date: promotionStartDate,
      end_date: promotionEndDate,
    };

    try {
      if (isEditingPromotion && currentPromotionCourse.promotion) {
        // Update existing promotion
        await apiFetch(
          `/teacher/update/promotion/${currentPromotionCourse.promotion.id}`,
          {
            method: "POST", // Your backend uses POST for update, but PUT is more RESTful
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(promotionData),
          }
        );
        Swal.fire({
          title: "Cập nhật khuyến mãi thành công!",
          text: "Thông tin khuyến mãi đã được cập nhật.",
          icon: "success",
          confirmButtonColor: "#5624d0",
          timer: 2500,
          timerProgressBar: true,
        });
      } else {
        // Add new promotion
        await apiFetch(
          `/teacher/add/promotion/course/${currentPromotionCourse.id}`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(promotionData),
          }
        );
        Swal.fire({
          title: "Thêm khuyến mãi thành công!",
          text: "Khuyến mãi mới đã được thêm vào khóa học.",
          icon: "success",
          confirmButtonColor: "#5624d0",
          timer: 2500,
          timerProgressBar: true,
        });
      }

      setShowPromotionForm(false);
      resetPromotionForm();
      fetchCourses(); // Re-fetch courses to display updated promotion info
    } catch (error) {
      console.error("Lỗi khi gửi khuyến mãi:", error);
      Swal.fire({
        title: "Lỗi!",
        text: error.message || "Không thể lưu khuyến mãi. Vui lòng thử lại.",
        icon: "error",
        confirmButtonText: "Đã hiểu",
        confirmButtonColor: "#e63757",
      });
    }
  };

  const handleDeletePromotion = async (promotionId) => {
    // Removed courseId
    Swal.fire({
      title: "Bạn có chắc không?",
      text: "Bạn sẽ xóa khuyến mãi này!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "Vâng, xóa nó!",
      cancelButtonText: "Hủy",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await apiFetch(`/teacher/delete/promotion/${promotionId}`, {
            method: "POST", // Your backend uses POST for delete, but DELETE is more RESTful
          });
          Swal.fire({
            title: "Đã xóa!",
            text: "Khuyến mãi đã được xóa thành công.",
            icon: "success",
            confirmButtonColor: "#5624d0",
          });
          fetchCourses(); // Re-fetch courses to update display
        } catch (error) {
          console.error("Lỗi khi xóa khuyến mãi:", error);
          Swal.fire({
            title: "Lỗi!",
            text:
              error.message || "Không thể xóa khuyến mãi. Vui lòng thử lại.",
            icon: "error",
            confirmButtonColor: "#e63757",
          });
        }
      }
    });
  };

  // Helper to check if a promotion is currently active
  const isPromotionActive = (promotion) => {
    if (!promotion) return false;
    const now = new Date();
    const startDate = new Date(promotion.start_date);
    const endDate = new Date(promotion.end_date);
    return now >= startDate && now <= endDate;
  };

  // --- RENDER SECTION ---
  return (
    <div className="my-course-container">
      <h1>Khóa học của tôi</h1>

      <button className="add-course-btn" onClick={handleAddCourseClick}>
        Thêm khóa học mới
      </button>

      {/* Course Form Modal */}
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
                resetCourseForm();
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
                <label htmlFor="coursePrice">Giá:</label>
                <input
                  type="number"
                  id="coursePrice"
                  value={coursePrice}
                  onChange={(e) => setCoursePrice(e.target.value)}
                  required
                  step="1000"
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
                    resetCourseForm();
                  }}
                >
                  Hủy
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Promotion Form Modal */}
      {showPromotionForm && currentPromotionCourse && (
        <div className="course-form-modal-overlay">
          <div
            className="course-form-modal-content"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="modal-close-btn"
              onClick={() => {
                setShowPromotionForm(false);
                resetPromotionForm();
              }}
            >
              &times;
            </button>
            <h2>
              {isEditingPromotion ? "Chỉnh sửa" : "Thêm"} Khuyến mãi cho khóa{" "}
              <span className="course-name-in-modal">
                "{currentPromotionCourse.name}"
              </span>
            </h2>
            <form onSubmit={handleSubmitPromotion}>
              <div className="form-group">
                <label htmlFor="promotionDiscountValue">
                  Giá trị giảm giá (%):
                </label>
                <input
                  type="number"
                  id="promotionDiscountValue"
                  value={promotionDiscountValue}
                  onChange={(e) => setPromotionDiscountValue(e.target.value)}
                  min="1"
                  max="100"
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="promotionStartDate">Ngày bắt đầu:</label>
                <input
                  type="date"
                  id="promotionStartDate"
                  value={promotionStartDate}
                  onChange={(e) => setPromotionStartDate(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="promotionEndDate">Ngày kết thúc:</label>
                <input
                  type="date"
                  id="promotionEndDate"
                  value={promotionEndDate}
                  onChange={(e) => setPromotionEndDate(e.target.value)}
                  required
                />
              </div>
              <div className="form-actions">
                <button type="submit">
                  {isEditingPromotion
                    ? "Cập nhật Khuyến mãi"
                    : "Tạo Khuyến mãi"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowPromotionForm(false);
                    resetPromotionForm();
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
        <p>Không tìm thấy khóa học nào. Hãy thêm một khóa học mới!</p>
      ) : (
        <div className="course-list">
          {courses.map((course) => {
            const hasActivePromotion =
              course.promotion && isPromotionActive(course.promotion);
            const originalPrice = parseFloat(course.price);
            let discountedPrice = originalPrice;
            if (hasActivePromotion) {
              discountedPrice =
                originalPrice * (1 - course.promotion.discount_value / 100);
            }

            return (
              <div key={course.id} className="course-card">
                {hasActivePromotion && (
                  <div className="promotion-badge">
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
                  <p>
                    <strong>Loại:</strong> {course.category}
                  </p>
                  <p className="price-display">
                    <strong>Giá:</strong>{" "}
                    {hasActivePromotion ? (
                      <>
                        <span className="original-price">
                          {formatVND(originalPrice)}
                        </span>{" "}
                        <span className="discounted-price">
                          {formatVND(discountedPrice)}
                        </span>
                      </>
                    ) : (
                      formatVND(originalPrice)
                    )}
                  </p>
                  <p>
                    <strong>Trạng thái:</strong> {course.status}
                  </p>
                  {course.promotion && (
                    <div className="promotion-info-section">
                      {isPromotionActive(course.promotion) ? (
                        <p className="active-promotion">
                          Khuyến mãi: -{course.promotion.discount_value}% (Còn{" "}
                          {Math.ceil(
                            (new Date(course.promotion.end_date).getTime() -
                              new Date().getTime()) /
                              (1000 * 60 * 60 * 24)
                          )}{" "}
                          ngày)
                        </p>
                      ) : (
                        <p className="inactive-promotion">
                          Khuyến mãi hết hạn: -{course.promotion.discount_value}
                          %
                        </p>
                      )}
                      <div className="promotion-actions">
                        <button
                          className="edit-promotion-btn"
                          onClick={() => handleAddPromotionClick(course)} // Re-using for edit
                        >
                          Sửa khuyến mãi
                        </button>
                        <button
                          className="delete-promotion-btn"
                          onClick={() =>
                            handleDeletePromotion(
                              course.promotion.id /* Removed course.id */
                            )
                          }
                        >
                          Xóa khuyến mãi
                        </button>
                      </div>
                    </div>
                  )}
                </div>
                <div className="course-card-actions">
                  {!course.promotion && ( // Only show "Add Promotion" if no promotion exists
                    <button
                      className="add-promotion-btn"
                      onClick={() => handleAddPromotionClick(course)}
                    >
                      Thêm khuyến mãi
                    </button>
                  )}
                  <button onClick={() => handleViewDetails(course.id)}>
                    Xem chi tiết
                  </button>
                  <button onClick={() => handleEditCourseClick(course)}>
                    Sửa
                  </button>
                  <button
                    className="delete-btn"
                    onClick={() => handleDeleteCourse(course.id)}
                  >
                    Xóa
                  </button>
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
