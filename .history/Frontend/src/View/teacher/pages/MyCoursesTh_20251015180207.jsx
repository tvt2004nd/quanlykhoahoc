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
  const [showCourseForm, setShowCourseForm] = useState(false); // Renamed from showForm for clarity
  const [isEditingCourse, setIsEditingCourse] = useState(false); // Renamed from isEditing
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

  // --- New state for Promotions ---
  const [showPromotionForm, setShowPromotionForm] = useState(false);
  const [isEditingPromotion, setIsEditingPromotion] = useState(false);
  const [currentPromotion, setCurrentPromotion] = useState(null); // Stores the promotion object being edited
  const [promotionCourseId, setPromotionCourseId] = useState(null); // Stores the courseId for which promotion is being managed
  const [discountValue, setDiscountValue] = useState("");
  const [promotionStartDate, setPromotionStartDate] = useState("");
  const [promotionEndDate, setPromotionEndDate] = useState("");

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

  // --- Course Form Handlers ---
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

  const handleAddCourseClick = () => {
    setIsEditingCourse(false);
    resetCourseForm();
    setShowCourseForm(true);
  };

  const handleEditCourseClick = (course) => {
    setIsEditingCourse(true);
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
    setShowCourseForm(true);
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
    if (isNaN(parsedPrice) || parsedPrice < 0) {
      // Price can be 0, but not negative
      Swal.fire({
        title: "Lỗi nhập liệu!",
        text: "Giá khóa học phải là một số không âm hợp lệ.",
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
      if (isEditingCourse) {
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
      setShowCourseForm(false);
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
      // If no new file is selected, revert to the existing course image URL if available
      setImagePreview(courseImageUrl);
    }
  };

  const handleViewDetails = (courseId) => {
    navigate(`/teacher/course/${courseId}/lessons`);
  };

  // --- Promotion Form Handlers ---
  const resetPromotionForm = () => {
    setDiscountValue("");
    setPromotionStartDate("");
    setPromotionEndDate("");
    setCurrentPromotion(null);
    setPromotionCourseId(null);
  };

  const handleManagePromotionClick = (course) => {
    setPromotionCourseId(course.id);
    if (course.promotion) {
      setIsEditingPromotion(true);
      setCurrentPromotion(course.promotion);
      setDiscountValue(course.promotion.discount_value.toString());
      // Format dates to YYYY-MM-DD for input type="date"
      setPromotionStartDate(
        new Date(course.promotion.start_date).toISOString().split("T")[0]
      );
      setPromotionEndDate(
        new Date(course.promotion.end_date).toISOString().split("T")[0]
      );
    } else {
      setIsEditingPromotion(false);
      resetPromotionForm();
    }
    setShowPromotionForm(true);
  };

  const handleDeletePromotion = async (promotionId, courseId) => {
    Swal.fire({
      title: "Bạn có chắc không?",
      text: "Bạn sẽ xóa khuyến mãi này khỏi khóa học.",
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
            method: "POST", // Your controller uses POST for delete, consider changing to DELETE
          });
          Swal.fire({
            title: "Đã xóa!",
            text: "Khuyến mãi đã được xóa thành công.",
            icon: "success",
            confirmButtonColor: "#5624d0",
          });
          fetchCourses(); // Re-fetch courses to update promotion status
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

  const handleSubmitPromotion = async (e) => {
    e.preventDefault();

    const parsedDiscount = parseFloat(discountValue);
    if (isNaN(parsedDiscount) || parsedDiscount <= 0 || parsedDiscount >= 100) {
      // Discount value as percentage
      Swal.fire({
        title: "Lỗi nhập liệu!",
        text: "Giá trị giảm giá phải là một số dương hợp lệ nhỏ hơn 100.",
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

    const startDateObj = new Date(promotionStartDate);
    const endDateObj = new Date(promotionEndDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Normalize today's date

    if (endDateObj < startDateObj) {
      Swal.fire({
        title: "Lỗi nhập liệu!",
        text: "Ngày kết thúc phải sau ngày bắt đầu.",
        icon: "warning",
        confirmButtonText: "Sửa lại",
        confirmButtonColor: "#e63757",
      });
      return;
    }

    // if (startDateObj < today) {
    //   Swal.fire({
    //     title: "Lỗi nhập liệu!",
    //     text: "Ngày bắt đầu không được trong quá khứ.",
    //     icon: "warning",
    //     confirmButtonText: "Sửa lại",
    //     confirmButtonColor: "#e63757",
    //   });
    //   return;
    // }

    const promotionData = {
      discount_value: parsedDiscount,
      start_date: promotionStartDate,
      end_date: promotionEndDate,
    };

    try {
      if (isEditingPromotion && currentPromotion) {
        await apiFetch(
          `/teacher/update/promotion/${currentPromotion.promotionId}`,
          {
            method: "POST", // Your controller uses POST for update, consider changing to PUT
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(promotionData),
          }
        );
        Swal.fire({
          title: "Cập nhật thành công!",
          text: "Khuyến mãi đã được cập nhật.",
          icon: "success",
          confirmButtonText: "OK",
          confirmButtonColor: "#5624d0",
          timer: 2500,
          timerProgressBar: true,
        });
      } else {
        await apiFetch(`/teacher/add/promotion/course/${promotionCourseId}`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(promotionData),
        });
        Swal.fire({
          title: "Thêm thành công!",
          text: "Khuyến mãi mới đã được tạo.",
          icon: "success",
          confirmButtonText: "Tuyệt vời!",
          confirmButtonColor: "#5624d0",
          timer: 2500,
          timerProgressBar: true,
        });
      }
      setShowPromotionForm(false);
      resetPromotionForm();
      fetchCourses();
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

  const calculateDiscountedPrice = (originalPrice, discountPercentage) => {
    if (originalPrice == null || discountPercentage == null) return null;
    const numPrice = parseFloat(originalPrice);
    const numDiscount = parseFloat(discountPercentage);
    if (
      isNaN(numPrice) ||
      isNaN(numDiscount) ||
      numDiscount <= 0 ||
      numDiscount >= 100
    )
      return null;

    return numPrice * (1 - numDiscount / 100);
  };

  const isPromotionActive = (promotion) => {
    if (!promotion || !promotion.start_date || !promotion.end_date)
      return false;
    const now = new Date();
    const startDate = new Date(promotion.start_date);
    const endDate = new Date(promotion.end_date);
    // Ensure the comparison is robust by normalizing time or comparing dates only
    return (
      now >= new Date(startDate.toDateString()) &&
      now <= new Date(endDate.toDateString() + " 23:59:59")
    );
  };

  return (
    <div className="my-course-container">
      <h1>Khóa học của tôi</h1>

      <button className="add-course-btn" onClick={handleAddCourseClick}>
        Thêm khóa học mới
      </button>

      {/* --- Course Form Modal --- */}
      {showCourseForm && (
        <div className="course-form-modal-overlay">
          <div
            className="course-form-modal-content"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="modal-close-btn"
              onClick={() => {
                setShowCourseForm(false);
                resetCourseForm();
              }}
            >
              &times;
            </button>
            <h2>
              {isEditingCourse ? "Chỉnh sửa Khóa học" : "Thêm Khóa học mới"}
            </h2>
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
                  min="0" // Allow price to be 0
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
                {(imagePreview || courseImageUrl) && (
                  <img
                    src={imagePreview || courseImageUrl} // Use preview first, then existing URL
                    alt="Ảnh xem trước"
                    className="image-preview"
                  />
                )}
              </div>
              <div className="form-actions">
                <button type="submit">
                  {isEditingCourse ? "Cập nhật Khóa học" : "Tạo Khóa học"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowCourseForm(false);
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

      {/* --- Promotion Form Modal --- */}
      {showPromotionForm && (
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
              {isEditingPromotion
                ? "Chỉnh sửa Khuyến mãi"
                : "Thêm Khuyến mãi mới"}
            </h2>
            <form onSubmit={handleSubmitPromotion}>
              <div className="form-group">
                <label htmlFor="discountValue">Giá trị giảm giá (%):</label>
                <input
                  type="number"
                  id="discountValue"
                  value={discountValue}
                  onChange={(e) => setDiscountValue(e.target.value)}
                  required
                  min="1"
                  max="99" // Assuming discount percentage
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
                {isEditingPromotion && currentPromotion && (
                  <button
                    type="button"
                    className="delete-promotion-btn"
                    onClick={() =>
                      handleDeletePromotion(
                        currentPromotion.promotionId,
                        promotionCourseId
                      )
                    }
                  >
                    Xóa Khuyến mãi
                  </button>
                )}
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

      {/* --- Course List Display --- */}
      {courses.length === 0 ? (
        <p className="no-courses-message">
          Không tìm thấy khóa học nào. Hãy thêm một khóa học mới!
        </p>
      ) : (
        <div className="course-list">
          {courses.map((course) => {
            const isActivePromotion = isPromotionActive(course.promotion);
            const discountedPrice = isActivePromotion
              ? calculateDiscountedPrice(
                  course.price,
                  course.promotion.discount_value
                )
              : null;

            return (
              <div key={course.id} className="course-card">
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
                  <div className="course-price-display">
                    {isActivePromotion ? (
                      <>
                        <p className="original-price">
                          Giá gốc: {formatVND(course.price)}
                        </p>
                        <p className="discounted-price">
                          Giảm giá: {formatVND(discountedPrice)}
                          <span className="discount-badge">
                            -{course.promotion.discount_value}%
                          </span>
                        </p>
                      </>
                    ) : (
                      <p>
                        <strong>Giá:</strong> {formatVND(course.price)}
                      </p>
                    )}
                  </div>
                  <p>
                    <strong>Trạng thái:</strong> {course.status}
                  </p>
                  <div className="course-card-actions">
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
                    <button
                      className="manage-promotion-btn"
                      onClick={() => handleManagePromotionClick(course)}
                    >
                      {course.promotion ? "Sửa Khuyến mãi" : "Thêm Khuyến mãi"}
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
