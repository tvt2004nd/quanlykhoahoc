import React, { useState } from "react";
import { useParams } from "react-router-dom";

export default function Lessons() {
  const { courseId } = useParams();
  const [lessons, setLessons] = useState([
    {
      id: 1,
      title: "Bài 1: Cài đặt môi trường",
      video_url: "link_video",
      quiz_count: 1,
    },
    {
      id: 2,
      title: "Bài 2: Các khái niệm cơ bản",
      video_url: "link_video",
      quiz_count: 0,
    },
  ]);
  const [newLessonTitle, setNewLessonTitle] = useState("");

  // SỬ DỤNG HÀM setLessons ĐỂ THÊM BÀI HỌC MỚI
  const handleAddLesson = () => {
    if (newLessonTitle.trim() === "") {
      alert("Vui lòng nhập tiêu đề bài học!");
      return;
    }

    const newId =
      lessons.length > 0 ? Math.max(...lessons.map((l) => l.id)) + 1 : 1;

    // Sử dụng setLessons để cập nhật state
    setLessons([
      ...lessons,
      {
        id: newId,
        title: newLessonTitle.trim(),
        video_url: "",
        quiz_count: 0,
      },
    ]);
    setNewLessonTitle("");
    alert(`Đã thêm bài học: "${newLessonTitle.trim()}"`);
  };

  // Hàm giả lập xóa bài học (Sử dụng setLessons để minh họa)
  const handleDeleteLesson = (id) => {
    setLessons(lessons.filter((lesson) => lesson.id !== id));
    alert(`Đã xóa bài học ID: ${id}`);
  };

  return (
    <div>
      <h1 className="page-title">
        Quản lý Bài học & Quiz (Khóa học ID: {courseId})
      </h1>

      {/* Form Thêm bài học mới */}
      <div style={{ display: "flex", gap: "10px", marginBottom: "20px" }}>
        <input
          type="text"
          value={newLessonTitle}
          onChange={(e) => setNewLessonTitle(e.target.value)}
          placeholder="Nhập tiêu đề bài học mới..."
          className="modern-input-field"
          style={{ flex: 1, margin: 0 }}
        />
        <button
          className="modern-action-btn"
          onClick={handleAddLesson}
          style={{ backgroundColor: "#28a745" }}
        >
          ➕ Thêm Bài học
        </button>
      </div>

      {/* Danh sách bài học */}
      <ul className="lesson-list" style={{ listStyle: "none", padding: 0 }}>
        {lessons.map((lesson) => (
          <li
            key={lesson.id}
            style={{
              border: "1px solid #ddd",
              padding: "15px",
              marginBottom: "10px",
              background: "#fff",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <span>
              <strong>{lesson.title}</strong>
              <p
                style={{ margin: "5px 0 0 0", fontSize: "14px", color: "#666" }}
              >
                Quiz:{" "}
                {lesson.quiz_count > 0
                  ? `${lesson.quiz_count} Quiz`
                  : "Chưa có Quiz"}
              </p>
            </span>
            <div>
              <button style={{ marginRight: "10px" }}>Sửa</button>
              <button onClick={() => handleDeleteLesson(lesson.id)}>Xóa</button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
