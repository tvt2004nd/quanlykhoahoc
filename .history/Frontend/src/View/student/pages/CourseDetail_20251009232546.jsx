import React, { useState, useEffect } from "react"; // Thêm useEffect để fetch data
import { useParams } from "react-router-dom";
// import const courseId: string | undefined <-- XÓA DÒNG NÀY

export default function CourseDetail() {
  // Bóc tách trực tiếp tham số 'courseId' từ đối tượng trả về của useParams()
  // Ví dụ: URL là /student/courses/101, thì courseId sẽ là "101"
  const { courseId } = useParams();

  // State chứa chi tiết khóa học
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);

  // ===========================================
  // Logic Fetch Dữ liệu (Sử dụng courseId đã sửa)
  // ===========================================
  useEffect(() => {
    if (courseId) {
      setLoading(true);
      // Giả lập Fetch API
      // Thay thế bằng fetch(`http://localhost:8080/api/courses/${courseId}`)
      setTimeout(() => {
        // Dữ liệu giả định dựa trên ID
        const fetchedData = {
          name: `Khóa học ID ${courseId}: React chuyên sâu`,
          teacher: "Giảng viên Xuân",
          description:
            "Khóa học đi sâu vào State Management, Hooks tùy chỉnh, và tối ưu hiệu suất ứng dụng React quy mô lớn.",
          price: 990000,
          rating: 4.8,
          lessons: [
            { id: 1, title: "Giới thiệu & Cài đặt môi trường" },
            { id: 2, title: "Hooks nâng cao: useReducer, useContext" },
          ],
          comments: [
            {
              id: 1,
              user: "Minh A",
              content: "Khóa học rất chi tiết!",
              rating: 5,
            },
          ],
        };
        setCourse(fetchedData);
        setLoading(false);
      }, 500);
    }
  }, [courseId]); // Dependency array: chạy lại khi courseId thay đổi

  // Hiển thị loading hoặc không tìm thấy
  if (loading) return <div>Đang tải chi tiết khóa học...</div>;
  if (!course) return <div>Không tìm thấy khóa học này.</div>;

  const handleEnroll = () => {
    alert(`Đã thêm khóa học "${course.name}" (ID: ${courseId}) vào giỏ hàng!`);
  };

  return (
    <div className="course-detail-page">
      <h1 className="page-title">{course.name}</h1>
      <p className="course-teacher">
        Giáo viên: **{course.teacher}** | Đánh giá: {course.rating} ⭐
      </p>

      <div
        className="course-main-section"
        style={{ display: "flex", gap: "30px" }}
      >
        {/* Nội dung và Bài học */}
        <div className="course-info" style={{ flex: 3 }}>
          <h2>Mô tả Khóa học</h2>
          <p>{course.description}</p>

          <h2 style={{ marginTop: "30px" }}>
            Nội dung Khóa học ({course.lessons.length} bài)
          </h2>
          <ul className="lesson-list">
            {course.lessons.map((lesson) => (
              <li
                key={lesson.id}
                className="lesson-item"
                style={{
                  border: "1px solid #eee",
                  padding: "10px",
                  margin: "5px 0",
                }}
              >
                {lesson.title}
              </li>
            ))}
          </ul>
        </div>

        {/* Khu vực Mua khóa học (Action Card) */}
        <div
          className="course-action-card"
          style={{
            flex: 1,
            padding: "20px",
            border: "1px solid #ddd",
            borderRadius: "8px",
            background: "#fff",
            alignSelf: "flex-start",
          }}
        >
          <div className="price-box" style={{ marginBottom: "15px" }}>
            <span>Giá Khóa học:</span>
            <span
              className="price-value"
              style={{
                fontWeight: "bold",
                fontSize: "24px",
                color: "#6a5acd",
                display: "block",
              }}
            >
              {course.price.toLocaleString()} VND
            </span>
          </div>
          <button
            onClick={handleEnroll}
            className="modern-action-btn"
            style={{
              backgroundColor: "#28a745",
              width: "100%",
              marginBottom: "10px",
            }}
          >
            Đăng ký ngay
          </button>
          <button
            onClick={handleEnroll}
            className="modern-action-btn"
            style={{ backgroundColor: "#007bff", width: "100%" }}
          >
            Thêm vào Giỏ hàng
          </button>
        </div>
      </div>

      {/* Bình luận và Đánh giá */}
      <div className="course-comments-section" style={{ marginTop: "40px" }}>
        <h2>Nhận xét ({course.comments.length})</h2>
        {course.comments.map((comment) => (
          <div
            key={comment.id}
            className="comment-item"
            style={{
              border: "1px solid #f0f0f5",
              padding: "15px",
              borderRadius: "5px",
              margin: "10px 0",
            }}
          >
            <strong>{comment.user}</strong> ({comment.rating} ⭐):
            <p style={{ margin: "5px 0 0 0" }}>{comment.content}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
