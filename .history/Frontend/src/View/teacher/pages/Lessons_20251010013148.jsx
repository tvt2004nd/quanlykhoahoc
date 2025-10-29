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

  const handleAddLesson = () => {
    alert("Mở modal/form tạo bài học mới");
  };

  return (
    <div>
      <h1 className="page-title">
        Quản lý Bài học & Quiz (Khóa học ID: {courseId})
      </h1>

      <button
        className="modern-action-btn"
        onClick={handleAddLesson}
        style={{ marginBottom: "20px", backgroundColor: "#28a745" }}
      >
        ➕ Thêm Bài học
      </button>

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
              <button>Xóa</button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
