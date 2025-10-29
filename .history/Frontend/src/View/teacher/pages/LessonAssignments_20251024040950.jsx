import React, { useState, useEffect, useCallback } from "react";
import Swal from "sweetalert2";
import { apiFetch } from "../../../utils/api.js";
import "./LessonAssignments.css"; // Ensure this CSS file exists

const LessonAssignments = ({
  lessonId,
  teacherId, // Still needed for API calls
  onEditAssignment, // New prop to handle editing in parent
  onAddAssignmentClick, // New prop to open add form in parent
}) => {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchAssignments = useCallback(async () => {
    if (!lessonId) {
      setAssignments([]);
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      setError(null);
      const data = await apiFetch(
        `/teacher/lesson-assignments/lesson/${lessonId}`
      );
      setAssignments(data);
    } catch (err) {
      console.error("Lỗi khi tải bài tập:", err);
      setError(err.message || "Không thể tải danh sách bài tập.");
      // No Swal.fire here, let the parent handle higher-level errors or re-try
    } finally {
      setLoading(false);
    }
  }, [lessonId]);

  useEffect(() => {
    fetchAssignments();
  }, [fetchAssignments]);

  const handleDeleteAssignment = async (assignmentId) => {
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
          await apiFetch(`/teacher/lesson-assignments/${assignmentId}`, {
            method: "DELETE",
          });
          Swal.fire({
            title: "Đã xóa!",
            text: "Bài tập của bạn đã được xóa thành công.",
            icon: "success",
            confirmButtonColor: "#5624d0",
          });
          fetchAssignments(); // Re-fetch assignments after deletion
        } catch (error) {
          console.error("Lỗi khi xóa bài tập:", error);
          Swal.fire({
            title: "Lỗi!",
            text: error.message || "Không thể xóa bài tập. Vui lòng thử lại.",
            icon: "error",
            confirmButtonColor: "#e63757",
          });
        }
      }
    });
  };

  if (loading) {
    return <div className="assignment-loading">Đang tải bài tập...</div>;
  }

  if (error) {
    return <div className="assignment-error">Lỗi: {error}</div>;
  }

  // Ensure lessonId is valid before showing content
  if (!lessonId) {
    return (
      <div className="lesson-assignments-section">
        <p className="no-assignments-message">
          Chọn một bài học để xem và quản lý bài tập.
        </p>
      </div>
    );
  }

  return (
    <div className="lesson-assignments-section">
      <h3>Bài tập</h3>
      <button
        className="add-assignment-btn"
        onClick={() => onAddAssignmentClick(lessonId)} // Pass lessonId to parent handler
        title="Thêm bài tập mới cho bài học này"
      >
        Thêm bài tập
      </button>

      {assignments.length === 0 ? (
        <p className="no-assignments-message">
          Chưa có bài tập nào cho bài học này.
        </p>
      ) : (
        <ul className="assignment-list">
          {assignments.map((assignment) => (
            <li key={assignment.id} className="assignment-item">
              <span className="assignment-file-name">
                <a
                  href={`http://localhost:8080${assignment.fileUrl}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Tải xuống bài tập"
                >
                  <i className="fa-solid fa-file-alt"></i> {assignment.fileName}
                </a>
              </span>
              <span className="assignment-upload-date">
                ({new Date(assignment.uploadDate).toLocaleDateString()})
              </span>
              <div className="assignment-actions">
                <button
                  className="edit-assignment-btn"
                  onClick={() => onEditAssignment(assignment)} // Call parent's edit handler
                  title="Cập nhật bài tập"
                >
                  Sửa
                </button>
                <button
                  className="delete-assignment-btn"
                  onClick={() => handleDeleteAssignment(assignment.id)}
                  title="Xóa bài tập"
                >
                  Xóa
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default LessonAssignments;
