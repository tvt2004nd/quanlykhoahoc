import React, { useEffect, useState } from "react";
import { apiFetch } from "../../../utils/api"; // Assuming apiFetch is in ../utils/api
import "./Students.css"; // Import the CSS file

// Utility for basic date formatting, since we're not using date-fns
const formatDate = (dateString) => {
  if (!dateString) return "N/A";
  const date = new Date(dateString);
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0"); // Months are 0-indexed
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
};

function Students() {
  const [students, setStudents] = useState([]);
  const [filteredStudents, setFilteredStudents] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [studentCourses, setStudentCourses] = useState([]);
  const [studentPayments, setStudentPayments] = useState([]);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState(null);

  // Fetch all students
  useEffect(() => {
    const fetchStudents = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await apiFetch("/admin/users/students");
        setStudents(data);
        setFilteredStudents(data); // Initialize filtered list with all students
      } catch (err) {
        setError("Failed to fetch students: " + err.message);
        console.error("Error fetching students:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchStudents();
  }, []);

  // Handle search input change
  useEffect(() => {
    const lowercasedSearchTerm = searchTerm.toLowerCase();
    const filtered = students.filter(
      (student) =>
        student.name.toLowerCase().includes(lowercasedSearchTerm) ||
        student.email.toLowerCase().includes(lowercasedSearchTerm) ||
        (student.phone &&
          student.phone.toLowerCase().includes(lowercasedSearchTerm))
    );
    setFilteredStudents(filtered);
  }, [searchTerm, students]);

  // Handle delete student
  const handleDeleteStudent = async (studentId) => {
    if (window.confirm("Are you sure you want to delete this student?")) {
      try {
        await apiFetch(`/admin/user/${studentId}`, { method: "DELETE" });
        setStudents(students.filter((student) => student.id !== studentId));
        alert("Student deleted successfully!");
      } catch (err) {
        setError("Failed to delete student: " + err.message);
        console.error("Error deleting student:", err);
      }
    }
  };

  // Handle view details (open modal and fetch specific data)
  const handleViewDetails = async (studentId) => {
    setIsModalOpen(true);
    setSelectedStudent(null); // Clear previous student data
    setStudentCourses([]);
    setStudentPayments([]);
    setDetailsLoading(true);
    setDetailsError(null);

    try {
      // Fetch student details
      const studentData = await apiFetch(`/admin/user/detail/${studentId}`);
      setSelectedStudent(studentData);

      // Fetch courses bought by student
      const coursesData = await apiFetch(`/admin/courses/student/${studentId}`);
      setStudentCourses(coursesData);

      // Fetch payments made by student
      const paymentsData = await apiFetch(
        `/admin/payment/payments/${studentId}`
      );
      setStudentPayments(paymentsData);
    } catch (err) {
      setDetailsError("Failed to load student details: " + err.message);
      console.error("Error fetching student details for modal:", err);
    } finally {
      setDetailsLoading(false);
    }
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedStudent(null);
    setStudentCourses([]);
    setStudentPayments([]);
    setDetailsError(null);
  };

  if (loading) {
    return (
      <div className="students-page">
        <h1>Student Management</h1>
        <p>Loading students...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="students-page">
        <h1>Student Management</h1>
        <p className="error-message">{error}</p>
      </div>
    );
  }

  return (
    <div className="students-page">
      <h1 className="students-title">Student Management</h1>

      <div className="students-search-bar">
        <input
          type="text"
          placeholder="Search by name, email, or phone..."
          className="students-search-input"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <span className="search-icon">🔍</span> {/* Simple search icon */}
      </div>

      <div className="students-table-container">
        <table className="students-table">
          <thead>
            <tr>
              <th>Avatar</th>
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredStudents.length > 0 ? (
              filteredStudents.map((student) => (
                <tr key={student.id}>
                  <td>
                    <img
                      src={
                        student.avatar ||
                        "https://via.placeholder.com/40/cccccc/ffffff?text=AV"
                      }
                      alt={student.name}
                      className="student-avatar"
                    />
                  </td>
                  <td>{student.name}</td>
                  <td>{student.email}</td>
                  <td>{student.phone || "N/A"}</td>
                  <td>
                    <div className="students-actions">
                      <button
                        onClick={() => handleViewDetails(student.id)}
                        className="action-button view-button"
                        title="View Details"
                      >
                        ℹ️
                      </button>
                      {/* You mentioned no edit, so I'm removing the edit button */}
                      {/* <button className="action-button edit-button" title="Edit Student">✏️</button> */}
                      <button
                        onClick={() => handleDeleteStudent(student.id)}
                        className="action-button delete-button"
                        title="Delete Student"
                      >
                        🗑️
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5" className="no-students-message">
                  No students found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Student Details Modal (Integrated) */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2 className="modal-title">Student Details</h2>
              <button onClick={closeModal} className="modal-close-button">
                ✖️
              </button>
            </div>
            <div className="modal-body">
              {detailsLoading ? (
                <p>Loading student details...</p>
              ) : detailsError ? (
                <p className="error-message">{detailsError}</p>
              ) : selectedStudent ? (
                <div className="student-details-container">
                  <div className="student-details-header">
                    <img
                      src={
                        selectedStudent.avatar ||
                        "https://via.placeholder.com/100/cccccc/ffffff?text=AV"
                      }
                      alt={selectedStudent.name}
                      className="student-details-avatar"
                    />
                    <h3>{selectedStudent.name}</h3>
                  </div>
                  <div className="student-details-info">
                    <p>
                      <strong>Email:</strong> {selectedStudent.email}
                    </p>
                    <p>
                      <strong>Phone:</strong> {selectedStudent.phone || "N/A"}
                    </p>
                    <p>
                      <strong>Birthday:</strong>{" "}
                      {formatDate(selectedStudent.birthday)}
                    </p>
                  </div>

                  <h4 className="details-section-title">Purchased Courses</h4>
                  {studentCourses.length > 0 ? (
                    <ul className="details-list">
                      {studentCourses.map((course) => (
                        <li key={course.id}>
                          {course.name} (Category: {course.category})
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="no-data-message">No courses purchased yet.</p>
                  )}

                  <h4 className="details-section-title">Payments</h4>
                  {studentPayments.length > 0 ? (
                    <ul className="details-list">
                      {studentPayments.map((payment) => (
                        <li key={payment.id}>
                          {formatDate(payment.date)} -{" "}
                          {payment.amount.toLocaleString("vi-VN", {
                            style: "currency",
                            currency: "VND",
                          })}{" "}
                          ({payment.method})
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="no-data-message">No payments recorded.</p>
                  )}
                </div>
              ) : (
                <p>Error: No student selected for details.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Students;
