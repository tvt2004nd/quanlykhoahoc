import React, { useEffect, useState } from "react";
import { apiFetch } from "../../../utils/api.js";
import Swal from "sweetalert2";
import "./MyCourseTh.css";

// Định nghĩa các loại khóa học để hiển thị trong select box
// Các giá trị (value) sẽ được gửi về backend, label là thứ người dùng nhìn thấy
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
  const [courseImageUrl, setCourseImageUrl] = useState(""); // Stores URL of existing image
  const [imagePreview, setImagePreview] = useState(null); // For display preview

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
    setCourseCategory(COURSE_TYPES_OPTIONS[0].value); // Reset về giá trị mặc định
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
    // Ensure price is a string for the input field, formatted if needed
    setCoursePrice(course.price != null ? course.price.toString() : "");
    setCourseCategory(course.category || COURSE_TYPES_OPTIONS[0].value);
    setCourseImage(null); // Clear selected image on edit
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
        text: "Giá khóa học phải là một số dương hợp lệ.",
        icon: "warning",
        confirmButtonText: "Sửa lại",
        confirmButtonColor: "#e63757",
      });
      return;
    }
    const priceToSend = parsedPrice.toFixed(2);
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
      setImagePreview(courseImageUrl); // Revert to existing image if no new file selected
    }
  };

  const handleViewDetails = (course) => {
    Swal.fire({
      title: `Chi tiết khóa học: ${course.name}`,
      html: `
        <p><strong>Mô tả:</strong> ${course.description}</p>
        <p><strong>Giá:</strong> $${
          course.price != null ? course.price.toFixed(2) : "N/A"
        }</p>
        <p><strong>Loại:</strong> ${course.category}</p>
        <p><strong>Trạng thái:</strong> ${course.status}</p>
        ${
          course.image
            ? `<p><img src="http://localhost:8080/uploads/${course.image}" alt="Ảnh Khóa Học" style="max-width: 100%; height: auto; border-radius: 8px; margin-top: 15px;"></p>`
            : ""
        }
        <p><strong>Bài học:</strong> (Sẽ triển khai danh sách bài học tại đây sau)</p>
      `,
      confirmButtonText: "Đóng",
      width: 600,
      padding: "3em",
      background: "#fff",
      backdrop: `
        rgba(0,0,123,0.4)
        left top
        no-repeat
      `,
      confirmButtonColor: "#5624d0",
    });
  };

  return (
    <div className="my-course-container">
      <h1>Khóa học của tôi</h1>

      <button className="add-course-btn" onClick={handleAddCourseClick}>
        Thêm khóa học mới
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
                <label htmlFor="coursePrice">Giá:</label>
                <input
                  type="number"
                  id="coursePrice"
                  value={coursePrice}
                  onChange={(e) => setCoursePrice(e.target.value)}
                  required
                  step="0.01" // Allows decimal input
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
        <p>Không tìm thấy khóa học nào. Hãy thêm một khóa học mới!</p>
      ) : (
        <div className="course-list">
          {courses.map((course) => (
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
                <p>
                  <strong>Giá:</strong> $
                  {course.price != null ? course.price.toFixed(2) : "N/A"}
                </p>
                <p>
                  <strong>Trạng thái:</strong> {course.status}
                </p>
                <div className="course-card-actions">
                  <button onClick={() => handleViewDetails(course)}>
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
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyCourseTh;
