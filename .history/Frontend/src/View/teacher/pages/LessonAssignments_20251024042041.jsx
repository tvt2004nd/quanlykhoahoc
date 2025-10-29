import React, { useState, useEffect, useCallback } from "react";
import Swal from "sweetalert2";
import { apiFetch } from "../../../utils/api.js"; // Adjust path as needed

const LessonAssignments = ({ lesson, teacherId, fetchLessonData }) => {
  const [assignments, setAssignments] = useState([]);
  const [showAssignmentForm, setShowAssignmentForm] = useState(false);
  const [isEditingAssignment, setIsEditingAssignment] = useState(false);
  const [currentAssignment, setCurrentAssignment] = useState(null);
  const [assignmentFile, setAssignmentFile] = useState(null);

  const fetchAssignments = useCallback(async () => {
    if (!lesson || !lesson.id) {
      setAssignments([]);
      return;
    }
    try {
      const data = await apiFetch(
        `/teacher/lesson-assignments/lesson/${lesson.id}`
      );
      setAssignments(data);
    } catch (error) {
      console.error("Error fetching assignments:", error);
      Swal.fire({
        title: "Lỗi!",
        text:
          error.message || "Không thể tải danh sách bài tập. Vui lòng thử lại.",
        icon: "error",
        confirmButtonColor: "#e63757",
      });
      setAssignments([]); // Clear assignments on error
    }
  }, [lesson]);

  useEffect(() => {
    fetchAssignments();
  }, [fetchAssignments]);

  const resetAssignmentForm = useCallback(() => {
    setAssignmentFile(null);
    setCurrentAssignment(null);
    setIsEditingAssignment(false);
  }, []);

  const handleAddAssignmentClick = () => {
    setIsEditingAssignment(false);
    resetAssignmentForm();
    setShowAssignmentForm(true);
  };

  const handleEditAssignmentClick = useCallback((assignment) => {
    setIsEditingAssignment(true);
    setCurrentAssignment(assignment);
    setAssignmentFile(null); // User must re-select file for update
    setShowAssignmentForm(true);
  }, []);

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
            text: "Bài tập đã được xóa thành công.",
            icon: "success",
            confirmButtonColor: "#5624d0",
          });
          fetchAssignments(); // Re-fetch assignments
          if (fetchLessonData) fetchLessonData(); // Refresh lesson data in parent if provided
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

  const handleSubmitAssignment = async (e) => {
    e.preventDefault();

    if (!assignmentFile) {
      Swal.fire({
        title: "Lỗi nhập liệu!",
        text: "Vui lòng chọn một tệp để tải lên.",
        icon: "warning",
        confirmButtonText: "Sửa lại",
        confirmButtonColor: "#e63757",
      });
      return;
    }

    const formData = new FormData();
    formData.append("file", assignmentFile); // Make sure this matches backend @RequestParam name

    try {
      if (isEditingAssignment && currentAssignment) {
        // Update existing assignment (replace file)
        await apiFetch(`/teacher/lesson-assignments/${currentAssignment.id}`, {
          method: "PUT",
          body: formData,
        });
        Swal.fire({
          title: "Cập nhật thành công!",
          text: "Bài tập của bạn đã được cập nhật.",
          icon: "success",
          confirmButtonText: "OK",
          confirmButtonColor: "#5624d0",
          timer: 2500,
          timerProgressBar: true,
        });
      } else {
        // Create new assignment
        formData.append("lessonId", lesson.id);
        // We'll let the backend determine teacherId from logged-in user in LessonAssignmentService
        // formData.append("teacherId", teacherId); // Removed as per backend change in createAssignment

        await apiFetch("/teacher/lesson-assignments/upload", {
          method: "POST",
          body: formData,
        });
        Swal.fire({
          title: "Thêm thành công!",
          text: "Bài tập mới đã được tạo.",
          icon: "success",
          confirmButtonText: "Tuyệt vời!",
          confirmButtonColor: "#5624d0",
          timer: 2500,
          timerProgressBar: true,
        });
      }
      setShowAssignmentForm(false);
      resetAssignmentForm();
      fetchAssignments(); // Re-fetch assignments after add/edit
      if (fetchLessonData) fetchLessonData(); // Refresh lesson data in parent if provided
    } catch (error) {
      console.error("Lỗi khi gửi bài tập:", error);
      Swal.fire({
        title: "Lỗi!",
        text: error.message || "Không thể lưu bài tập. Vui lòng thử lại.",
        icon: "error",
        confirmButtonText: "Đã hiểu",
        confirmButtonColor: "#e63757",
      });
    }
  };

  const handleFileChange = (e) => {
    setAssignmentFile(e.target.files[0]);
  };

  const getFullFileUrl = (relativePath) => {
    if (!relativePath) return null;
    return `http://localhost:8080${relativePath}`;
  };

  // Determine file type for icon display
  const getFileIcon = (fileName) => {
    const ext = fileName.split(".").pop().toLowerCase();
    switch (ext) {
      case "pdf":
        return "fa-file-pdf";
      case "doc":
      case "docx":
        return "fa-file-word";
      case "xls":
      case "xlsx":
        return "fa-file-excel";
      case "ppt":
      case "pptx":
        return "fa-file-powerpoint";
      case "zip":
      case "rar":
        return "fa-file-archive";
      case "jpg":
      case "jpeg":
      case "png":
      case "gif":
        return "fa-file-image";
      case "mp4":
      case "mov":
      case "avi":
        return "fa-file-video";
      case "mp3":
      case "wav":
        return "fa-file-audio";
      default:
        return "fa-file";
    }
  };

  if (!lesson) {
    return (
      <div className="lesson-assignments-container no-lesson-selected">
        <p>Chọn một bài học để quản lý bài tập.</p>
      </div>
    );
  }

  return (
    <div className="lesson-assignments-container">
      <h3>
        Bài tập cho bài học:{" "}
        <span className="assignment-lesson-title">{lesson.title}</span>
      </h3>
      <button className="add-assignment-btn" onClick={handleAddAssignmentClick}>
        <i className="fas fa-plus-circle"></i> Thêm bài tập
      </button>

      {assignments.length === 0 ? (
        <p className="no-assignments-message">
          Chưa có bài tập nào cho bài học này.
        </p>
      ) : (
        <ul className="assignment-list">
          {assignments.map((assignment) => (
            <li key={assignment.id} className="assignment-item">
              <div className="assignment-details">
                <i
                  className={`fas ${getFileIcon(
                    assignment.fileName
                  )} file-icon`}
                ></i>
                <a
                  href={getFullFileUrl(assignment.fileUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="assignment-file-link"
                  title="Xem/Tải xuống file"
                  download={assignment.fileName} // Suggest download
                >
                  {assignment.fileName}
                </a>
                <span className="assignment-upload-date">
                  Tải lên:{" "}
                  {new Date(assignment.uploadDate).toLocaleDateString()}
                </span>
              </div>
              <div className="assignment-actions">
                <button
                  className="edit-assignment-btn"
                  onClick={() => handleEditAssignmentClick(assignment)}
                  title="Cập nhật file bài tập"
                >
                  <i className="fas fa-edit"></i> Sửa
                </button>
                <button
                  className="delete-assignment-btn"
                  onClick={() => handleDeleteAssignment(assignment.id)}
                  title="Xóa bài tập"
                >
                  <i className="fas fa-trash-alt"></i> Xóa
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {/* Assignment Add/Edit Form Modal */}
      {showAssignmentForm && (
        <div
          className="assignment-form-modal-overlay"
          onClick={() => {
            setShowAssignmentForm(false);
            resetAssignmentForm();
          }}
        >
          <div
            className="assignment-form-modal-content"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="modal-close-btn"
              onClick={() => {
                setShowAssignmentForm(false);
                resetAssignmentForm();
              }}
              title="Đóng"
            >
              &times;
            </button>
            <h2>
              {isEditingAssignment ? "Cập nhật Bài tập" : "Thêm Bài tập mới"}
            </h2>
            <form onSubmit={handleSubmitAssignment}>
              <div className="form-group">
                <label htmlFor="assignmentFile">
                  Chọn File Bài tập (PDF, DOCX, etc.):
                </label>
                <input
                  type="file"
                  id="assignmentFile"
                  onChange={handleFileChange}
                  required={!isEditingAssignment} // Required only for new assignment
                  aria-label="Chọn file bài tập"
                />
                {isEditingAssignment && currentAssignment && (
                  <p className="current-file-info">
                    File hiện tại: <strong>{currentAssignment.fileName}</strong>
                    . Chọn file mới để thay thế.
                  </p>
                )}
              </div>
              <div className="form-actions">
                <button type="submit">
                  {isEditingAssignment ? "Cập nhật File" : "Tạo Bài tập"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowAssignmentForm(false);
                    resetAssignmentForm();
                  }}
                >
                  Hủy
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default LessonAssignments;
