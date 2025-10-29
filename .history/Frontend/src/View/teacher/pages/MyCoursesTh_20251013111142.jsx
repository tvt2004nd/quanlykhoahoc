import React, { useEffect, useState } from "react";
import { apiFetch } from "../../../utils/api.js"; // Adjust path as needed
import Swal from "sweetalert2";
import "./MyCourseTh.css"; // Create this CSS file for styling

const MyCourseTh = () => {
  const [courses, setCourses] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentCourse, setCurrentCourse] = useState(null);
  const [courseName, setCourseName] = useState("");
  const [courseDescription, setCourseDescription] = useState("");
  const [coursePrice, setCoursePrice] = useState("");
  const [courseCategory, setCourseCategory] = useState("");
  const [courseImage, setCourseImage] = useState(null); // For new image upload
  const [courseImageUrl, setCourseImageUrl] = useState(""); // For displaying existing image
  const [imagePreview, setImagePreview] = useState(null); // To display image before upload

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      const data = await apiFetch("/teacher/course");
      setCourses(data);
    } catch (error) {
      console.error("Error fetching courses:", error);
      Swal.fire("Error", error.message, "error");
    }
  };

  const handleAddCourseClick = () => {
    setIsEditing(false);
    setCurrentCourse(null);
    resetForm();
    setShowForm(true);
  };

  const handleEditCourseClick = (course) => {
    setIsEditing(true);
    setCurrentCourse(course);
    setCourseName(course.name);
    setCourseDescription(course.description);
    setCoursePrice(course.price);
    setCourseCategory(course.category);
    setCourseImage(null); // Reset image input
    setCourseImageUrl(
      course.image ? `http://localhost:8080/uploads/${course.image}` : null
    );
    setImagePreview(
      course.image ? `http://localhost:8080/uploads/${course.image}` : null
    );
    setShowForm(true);
  };

  const handleDeleteCourse = async (id) => {
    Swal.fire({
      title: "Are you sure?",
      text: "You won't be able to revert this!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "Yes, delete it!",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await apiFetch(`/teacher/course/${id}`, { method: "DELETE" });
          Swal.fire("Deleted!", "Your course has been deleted.", "success");
          fetchCourses();
        } catch (error) {
          console.error("Error deleting course:", error);
          Swal.fire("Error", error.message, "error");
        }
      }
    });
  };

  const handleSubmitCourse = async (e) => {
    e.preventDefault();

    const formData = new FormData();
    const courseData = {
      name: courseName,
      description: courseDescription,
      price: parseFloat(coursePrice),
      category: courseCategory,
    };

    formData.append(
      "course",
      new Blob([JSON.stringify(courseData)], { type: "application/json" })
    );

    if (courseImage) {
      formData.append("imageCourse", courseImage);
    }

    try {
      if (isEditing) {
        await apiFetch(`/teacher/update/course/${currentCourse.id}`, {
          method: "PUT",
          body: formData,
        });
        Swal.fire("Updated!", "Course updated successfully.", "success");
      } else {
        await apiFetch("/teacher/add/course", {
          method: "POST",
          body: formData,
        });
        Swal.fire("Added!", "Course added successfully.", "success");
      }
      setShowForm(false);
      fetchCourses();
    } catch (error) {
      console.error("Error submitting course:", error);
      Swal.fire("Error", error.message, "error");
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setCourseImage(file);
      setImagePreview(URL.createObjectURL(file));
    } else {
      setCourseImage(null);
      setImagePreview(courseImageUrl); // Revert to existing if no new file
    }
  };

  const resetForm = () => {
    setCourseName("");
    setCourseDescription("");
    setCoursePrice("");
    setCourseCategory("");
    setCourseImage(null);
    setCourseImageUrl("");
    setImagePreview(null);
    setCurrentCourse(null);
  };

  const handleViewDetails = (course) => {
    // This is where you would navigate or open a modal to show lessons
    Swal.fire({
      title: `Details for: ${course.name}`,
      html: `
        <p><strong>Description:</strong> ${course.description}</p>
        <p><strong>Price:</strong> $${course.price}</p>
        <p><strong>Category:</strong> ${course.category}</p>
        <p><strong>Status:</strong> ${course.status}</p>
        ${
          course.image
            ? `<p><img src="http://localhost:8080/uploads/${course.image}" alt="Course Image" style="max-width: 100%; height: auto;"></p>`
            : ""
        }
        <p><strong>Lessons:</strong> (Will implement lesson listing here later)</p>
      `,
      confirmButtonText: "Close",
      width: 600,
      padding: "3em",
      background: "#fff url(/images/trees.png)",
      backdrop: `
        rgba(0,0,123,0.4)
        url("/images/nyan-cat.gif")
        left top
        no-repeat
      `,
    });
  };

  return (
    <div className="my-course-container">
      <h1>My Courses</h1>

      <button className="add-course-btn" onClick={handleAddCourseClick}>
        Add New Course
      </button>

      {showForm && (
        <div className="course-form-modal">
          <div className="course-form-content">
            <h2>{isEditing ? "Edit Course" : "Add New Course"}</h2>
            <form onSubmit={handleSubmitCourse}>
              <div className="form-group">
                <label htmlFor="courseName">Course Name:</label>
                <input
                  type="text"
                  id="courseName"
                  value={courseName}
                  onChange={(e) => setCourseName(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="courseDescription">Description:</label>
                <textarea
                  id="courseDescription"
                  value={courseDescription}
                  onChange={(e) => setCourseDescription(e.target.value)}
                  required
                ></textarea>
              </div>
              <div className="form-group">
                <label htmlFor="coursePrice">Price:</label>
                <input
                  type="number"
                  id="coursePrice"
                  value={coursePrice}
                  onChange={(e) => setCoursePrice(e.target.value)}
                  required
                  step="0.01"
                />
              </div>
              <div className="form-group">
                <label htmlFor="courseCategory">Category:</label>
                <input
                  type="text"
                  id="courseCategory"
                  value={courseCategory}
                  onChange={(e) => setCourseCategory(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="courseImage">Course Image:</label>
                <input
                  type="file"
                  id="courseImage"
                  accept="image/*"
                  onChange={handleImageChange}
                />
                {imagePreview && (
                  <img
                    src={imagePreview}
                    alt="Image Preview"
                    className="image-preview"
                  />
                )}
              </div>
              <div className="form-actions">
                <button type="submit">
                  {isEditing ? "Update Course" : "Create Course"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    resetForm();
                  }}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {courses.length === 0 ? (
        <p>No courses found. Add a new course!</p>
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
                  <strong>Category:</strong> {course.category}
                </p>
                <p>
                  <strong>Price:</strong> ${course.price}
                </p>
                <p>
                  <strong>Status:</strong> {course.status}
                </p>
                <div className="course-card-actions">
                  <button onClick={() => handleViewDetails(course)}>
                    View Details
                  </button>
                  <button onClick={() => handleEditCourseClick(course)}>
                    Edit
                  </button>
                  <button
                    className="delete-btn"
                    onClick={() => handleDeleteCourse(course.id)}
                  >
                    Delete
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
