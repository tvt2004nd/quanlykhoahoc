import React, { useState, useEffect, useCallback, useRef } from "react";
import Swal from "sweetalert2";
import { apiFetch } from "../../../utils/api.js"; // Đảm bảo đường dẫn đúng
import "./LessonAssignments.css"; // Tạo file CSS này

const LessonAssignments = ({ lessonId, teacherId }) => {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [showAssignmentForm, setShowAssignmentForm] = useState(false);
  const [isEditingAssignment, setIsEditingAssignment] = useState(false);
  const [currentAssignment, setCurrentAssignment] = useState(null); // Bài tập đang chỉnh sửa
  const [assignmentFile, setAssignmentFile] = useState(null);
  const [filePreviewUrl, setFilePreviewUrl] = useState(null); // URL để xem trước file (nếu có)

  const fileInputRef = useRef(null); // Ref cho input file để reset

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
      Swal.fire({
        title: "Lỗi!",
        text: err.message || "Không thể tải danh sách bài tập.",
        icon: "error",
        confirmButtonColor: "#e63757",
      });
    } finally {
      setLoading(false);
    }
  }, [lessonId]);

  useEffect(() => {
    fetchAssignments();
  }, [fetchAssignments]);

  // Cleanup effect cho Blob URL
  useEffect(() => {
    return () => {
      if (filePreviewUrl && filePreviewUrl.startsWith("blob:")) {
        URL.revokeObjectURL(filePreviewUrl);
      }
    };
  }, [filePreviewUrl]);

  const resetAssignmentForm = useCallback(() => {
    setAssignmentFile(null);
    if (filePreviewUrl && filePreviewUrl.startsWith("blob:")) {
      URL.revokeObjectURL(filePreviewUrl);
    }
    setFilePreviewUrl(null);
    setCurrentAssignment(null);
    setIsEditingAssignment(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = ""; // Clear file input
    }
  }, [filePreviewUrl]);

  const handleAddAssignmentClick = () => {
    resetAssignmentForm();
    setShowAssignmentForm(true);
  };

  const handleEditAssignmentClick = useCallback(
    (assignment) => {
      setIsEditingAssignment(true);
      setCurrentAssignment(assignment);
      // Khi edit, không có file mới được chọn, nhưng hiển thị file cũ nếu có
      if (assignment.fileUrl) {
        // Assume fileUrl is relative, e.g., "/lesson-assignments/unique-file-name.pdf"
        setFilePreviewUrl(`http://localhost:8080${assignment.fileUrl}`);
      } else {
        setFilePreviewUrl(null);
      }
      setShowAssignmentForm(true);
    },
    [] // Không có dependency vì filePreviewUrl sẽ được set lại mỗi khi mở form edit
  );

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

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAssignmentFile(file);
      // Tạo Blob URL để hiển thị tên file hoặc xem trước nếu trình duyệt hỗ trợ
      if (filePreviewUrl && filePreviewUrl.startsWith("blob:")) {
        URL.revokeObjectURL(filePreviewUrl);
      }
      setFilePreviewUrl(URL.createObjectURL(file));
    } else {
      setAssignmentFile(null);
      if (filePreviewUrl && filePreviewUrl.startsWith("blob:")) {
        URL.revokeObjectURL(filePreviewUrl);
      }
      // Nếu không có file mới, và đang edit, hiển thị lại file cũ
      if (isEditingAssignment && currentAssignment?.fileUrl) {
        setFilePreviewUrl(`http://localhost:8080${currentAssignment.fileUrl}`);
      } else {
        setFilePreviewUrl(null);
      }
    }
  };

  const handleSubmitAssignment = async (e) => {
    e.preventDefault();

    if (!assignmentFile && !isEditingAssignment) {
      Swal.fire({
        title: "Lỗi nhập liệu!",
        text: "Vui lòng chọn một tệp bài tập để tải lên.",
        icon: "warning",
        confirmButtonText: "Sửa lại",
        confirmButtonColor: "#e63757",
      });
      return;
    }

    if (isEditingAssignment && !assignmentFile) {
      Swal.fire({
        title: "Lỗi nhập liệu!",
        text: "Vui lòng chọn tệp mới để cập nhật bài tập. Nếu không muốn thay đổi file, hãy hủy bỏ.",
        icon: "warning",
        confirmButtonText: "Sửa lại",
        confirmButtonColor: "#e63757",
      });
      return;
    }

    const formData = new FormData();
    formData.append("file", assignmentFile);

    try {
      if (isEditingAssignment) {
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
        await apiFetch(
          `/teacher/lesson-assignments/upload?lessonId=${lessonId}&teacherId=${teacherId}`,
          {
            method: "POST",
            body: formData,
          }
        );
        Swal.fire({
          title: "Thêm thành công!",
          text: "Bài tập mới đã được thêm.",
          icon: "success",
          confirmButtonText: "Tuyệt vời!",
          confirmButtonColor: "#5624d0",
          timer: 2500,
          timerProgressBar: true,
        });
      }
      setShowAssignmentForm(false);
      resetAssignmentForm();
      fetchAssignments(); // Re-fetch all assignments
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

  if (loading) {
    return <div className="assignment-loading">Đang tải bài tập...</div>;
  }

  if (error) {
    return <div className="assignment-error">Lỗi: {error}</div>;
  }

  return (
    <div className="lesson-assignments-section">
      <h3>Bài tập của bài học</h3>
      <button
        className="add-assignment-btn"
        onClick={handleAddAssignmentClick}
        disabled={!lessonId} // Disable if no lesson is selected
        title={
          !lessonId ? "Vui lòng chọn một bài học trước" : "Thêm bài tập mới"
        }
      >
        Thêm bài tập
      </button>

      {assignments.length === 0 ? (
        <p className="no-assignments-message">
          {!lessonId
            ? "Vui lòng chọn một bài học để xem bài tập."
            : "Chưa có bài tập nào cho bài học này."}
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
                  onClick={() => handleEditAssignmentClick(assignment)}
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
                  Chọn tệp bài tập (PDF, DOCX, ...):
                </label>
                <input
                  type="file"
                  id="assignmentFile"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  // Nếu đang thêm mới thì require, nếu đang sửa thì không (vì có thể không chọn file mới)
                  required={!isEditingAssignment}
                  aria-label="Chọn tệp bài tập"
                />
                {(filePreviewUrl || currentAssignment?.fileName) && (
                  <div className="file-preview">
                    <p>
                      File đã chọn:{" "}
                      <strong>
                        {assignmentFile?.name || currentAssignment?.fileName}
                      </strong>
                    </p>
                    {/* Bạn có thể thêm logic hiển thị thumbnail cho PDF/hình ảnh nếu muốn */}
                    {filePreviewUrl &&
                      (assignmentFile?.type.includes("image") ||
                        (currentAssignment?.fileName &&
                          currentAssignment.fileName.match(
                            /\.(jpeg|jpg|png|gif)$/i
                          ))) && (
                        <img
                          src={filePreviewUrl}
                          alt="File preview"
                          className="image-file-preview"
                        />
                      )}
                    {filePreviewUrl &&
                      (assignmentFile?.type.includes("pdf") ||
                        (currentAssignment?.fileName &&
                          currentAssignment.fileName.match(/\.(pdf)$/i))) && (
                        <p>
                          <a
                            href={filePreviewUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            Xem trước PDF
                          </a>
                        </p>
                      )}
                  </div>
                )}
              </div>
              <div className="form-actions">
                <button type="submit">
                  {isEditingAssignment ? "Cập nhật" : "Tải lên"}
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
