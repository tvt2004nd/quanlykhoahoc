import React, { useEffect, useState } from "react";
import { apiFetch } from "../../../utils/api.js";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";
import styles from "./MyCourseTh.module.css";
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
  const [coursePrice, setCoursePrice] = useState("");
  const [courseCategory, setCourseCategory] = useState(
    COURSE_TYPES_OPTIONS[0].value
  );
  const [courseImage, setCourseImage] = useState(null);
  const [courseImageUrl, setCourseImageUrl] = useState("");
  const [imagePreview, setImagePreview] = useState(null);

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
    // --- End Frontend Validation ---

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
          body: formData, // apiFetch handles FormData correctly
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
          body: formData, // apiFetch handles FormData correctly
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

  // Helper function to check if a promotion is active
  const isPromotionActive = (promotion) => {
    if (
      promotion?.discount_value > 0 &&
      promotion?.start_date &&
      promotion?.end_date
    ) {
      const now = new Date();
      const promoStartDate = new Date(promotion.start_date);
      promoStartDate.setHours(0, 0, 0, 0);
      const promoEndDate = new Date(promotion.end_date);
      promoEndDate.setHours(23, 59, 59, 999);
      return now >= promoStartDate && now <= promoEndDate;
    }
    return false;
  };

  return (
    <div className={styles["thc-my-course-container"]}>
      <div className={styles["thc-hero-section"]}>
        <div className={styles["thc-hero-content"]}>
          <h1>
            <i className="fas fa-chalkboard-teacher"></i> Quản lý Khóa học của
            tôi
          </h1>
          <p>
            Tạo, chỉnh sửa và quản lý các khóa học của bạn một cách dễ dàng.
            Truyền đạt kiến thức và kết nối với học viên!
          </p>
          <button
            className={styles["thc-add-course-btn"]}
            onClick={handleAddCourseClick}
          >
            <i className="fas fa-plus-circle"></i> Thêm khóa học mới
          </button>
        </div>
        <div className={styles["thc-hero-image"]}>
          {/* You can add an image here or keep it as a placeholder */}
        </div>
      </div>

      {showForm && (
        <div className={styles["thc-course-form-modal-overlay"]}>
          <div
            className={styles["thc-course-form-modal-content"]}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className={styles["thc-modal-close-btn"]}
              onClick={() => {
                setShowForm(false);
                resetForm();
              }}
            >
              &times;
            </button>
            <h2>{isEditing ? "Chỉnh sửa Khóa học" : "Thêm Khóa học mới"}</h2>
            <form onSubmit={handleSubmitCourse}>
              <div className={styles["thc-form-group"]}>
                <label htmlFor="courseName">Tên Khóa học:</label>
                <input
                  type="text"
                  id="courseName"
                  value={courseName}
                  onChange={(e) => setCourseName(e.target.value)}
                  required
                />
              </div>
              <div className={styles["thc-form-group"]}>
                <label htmlFor="courseDescription">Mô tả:</label>
                <textarea
                  id="courseDescription"
                  value={courseDescription}
                  onChange={(e) => setCourseDescription(e.target.value)}
                  required
                ></textarea>
              </div>
              <div className={styles["thc-form-group"]}>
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
              <div className={styles["thc-form-group"]}>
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

              <div className={styles["thc-form-group"]}>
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
                    className={styles["thc-image-preview"]}
                  />
                )}
              </div>
              <div className={styles["thc-form-actions"]}>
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

      {/* Course List Section */}
      <div className={styles["thc-course-list-section"]}>
        <h2 className={styles["thc-section-title"]}>Danh sách khóa học</h2>
        {courses.length === 0 ? (
          <p className={styles["thc-no-courses-message"]}>
            Không tìm thấy khóa học nào. Hãy thêm một khóa học mới!
          </p>
        ) : (
          <div className={styles["thc-course-list"]}>
            {courses.map((course) => {
              const activePromotion = isPromotionActive(course.promotion);
              const discountedPrice = activePromotion
                ? getDiscountedPrice(
                    course.price,
                    course.promotion.discount_value
                  )
                : null;

              return (
                <div key={course.id} className={styles["thc-course-card"]}>
                  {activePromotion && (
                    <div className={styles["thc-discount-badge"]}>
                      -{course.promotion.discount_value}%
                    </div>
                  )}
                  {course.image && (
                    <img
                      src={`http://localhost:8080/uploads/${course.image}`}
                      alt={course.name}
                      className={styles["thc-course-card-image"]}
                    />
                  )}
                  <div className={styles["thc-course-card-content"]}>
                    <h3>{course.name}</h3>
                    <p className={styles["thc-course-category"]}>
                      <strong>Loại:</strong> {course.category}
                    </p>
                    <div className={styles["thc-course-price-info"]}>
                      {activePromotion ? (
                        <>
                          <p className={styles["thc-original-price-label"]}>
                            Giá gốc: <del>{formatVND(course.price)}</del>
                          </p>
                          <p className={styles["thc-discounted-price-label"]}>
                            Giá ưu đãi:{" "}
                            <strong>{formatVND(discountedPrice)}</strong>
                          </p>
                          <p className={styles["thc-promotion-end-date"]}>
                            <i className="far fa-calendar-alt"></i> Kết thúc:{" "}
                            {new Date(
                              course.promotion.end_date
                            ).toLocaleDateString("vi-VN")}
                          </p>
                        </>
                      ) : (
                        <p className={styles["thc-full-price-label"]}>
                          Giá: <strong>{formatVND(course.price)}</strong>
                        </p>
                      )}
                    </div>
                    <p className={styles["thc-course-status"]}>
                      <strong>Trạng thái:</strong> {course.status}
                    </p>
                    <div className={styles["thc-course-card-actions"]}>
                      <button onClick={() => handleViewDetails(course.id)}>
                        <i className="fas fa-eye"></i> Xem
                      </button>
                      <button onClick={() => handleEditCourseClick(course)}>
                        <i className="fas fa-edit"></i> Sửa
                      </button>
                      <button
                        className={styles["thc-delete-btn"]}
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
    </div>
  );
};

export default MyCourseTh;
