/* General Page Layout */
.teacher-students-list-page {
  font-family: "Segoe UI", Tahoma, Geneva, Verdana, sans-serif;
  background-color: #f4f7f6;
  color: #333;
}

/* Set the fixed width for the main content container */
.teacher-students-list-content {
  width: 1800px; /* Fixed width as requested */
  margin: 0 auto; /* Center the container */
  padding: 40px; /* Add some padding inside */
  box-sizing: border-box; /* Include padding in the width */
}

/* Hero Section (Renamed classes) */
.teacher-students-hero {
  position: relative;
  height: 350px; /* Slightly increased height */
  background-image: url("https://images.unsplash.com/photo-1542435503-956c469947f6?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D");
  background-size: cover;
  background-position: center;
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  color: white;
  margin-bottom: 50px; /* More space below hero */
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
}

.teacher-hero-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.65); /* Darker overlay */
  z-index: 1;
}

.teacher-hero-content {
  position: relative;
  z-index: 2;
  max-width: 900px;
  padding: 20px;
}

.teacher-hero-title {
  font-size: 4em; /* Larger title */
  margin-bottom: 15px;
  letter-spacing: 1px;
  font-weight: 700;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
}

.teacher-hero-description {
  font-size: 1.3em;
  margin-bottom: 35px;
  line-height: 1.7;
}

.teacher-hero-cta {
  background-color: #007bff;
  color: white;
  padding: 14px 35px;
  border: none;
  border-radius: 8px; /* Slightly more rounded */
  font-size: 1.2em;
  cursor: pointer;
  transition: background-color 0.3s ease, transform 0.2s ease;
  box-shadow: 0 4px 10px rgba(0, 123, 255, 0.3);
}

.teacher-hero-cta:hover {
  background-color: #0056b3;
  transform: translateY(-3px);
}

/* Section Title */
.teacher-section-title {
  font-size: 3em; /* Larger section title */
  color: #2c3e50;
  text-align: center;
  margin-bottom: 50px; /* More space */
  position: relative;
  font-weight: 700;
}

.teacher-section-title::after {
  content: "";
  position: absolute;
  left: 50%;
  bottom: -15px; /* Adjust line position */
  transform: translateX(-50%);
  width: 100px; /* Wider line */
  height: 5px; /* Thicker line */
  background-color: #007bff;
  border-radius: 3px;
}

.teacher-no-students-message {
  text-align: center;
  font-size: 1.2em;
  color: #777;
  padding: 60px;
  background-color: #fff;
  border-radius: 12px;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.07);
  margin-top: 40px;
  border: 1px solid #e0e0e0;
}

/* Students Grid */
.teacher-students-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); /* Slightly wider cards */
  gap: 35px; /* More gap */
  padding: 20px 0;
}

.teacher-student-card {
  background-color: white;
  border-radius: 15px; /* More rounded */
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1); /* Stronger shadow */
  overflow: hidden;
  text-align: center;
  transition: transform 0.3s ease, box-shadow 0.3s ease;
  padding: 30px 20px; /* Increased padding */
  display: flex;
  flex-direction: column;
  align-items: center;
  border: 1px solid #e0e0e0;
}

.teacher-student-card:hover {
  transform: translateY(-8px); /* More pronounced lift */
  box-shadow: 0 15px 40px rgba(0, 0, 0, 0.15);
}

.teacher-student-avatar {
  width: 140px; /* Larger avatar */
  height: 140px;
  border-radius: 50%;
  object-fit: cover;
  margin-bottom: 20px;
  border: 5px solid #007bff; /* Accent border */
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  background-color: #eee;
}

.teacher-student-info {
  padding: 0 15px;
  flex-grow: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  width: 100%;
}

.teacher-student-name {
  font-size: 1.8em; /* Larger name */
  color: #2c3e50;
  margin-bottom: 8px;
  font-weight: 600;
}

.teacher-student-email,
.teacher-student-phone {
  font-size: 1em;
  color: #555;
  margin-bottom: 10px;
  word-wrap: break-word;
}

.teacher-detail-button {
  background-color: #28a745;
  color: white;
  padding: 12px 25px;
  border: none;
  border-radius: 8px;
  font-size: 1.05em;
  cursor: pointer;
  transition: background-color 0.3s ease, transform 0.2s ease;
  margin-top: 20px;
  width: calc(100% - 30px); /* Adjust width to fit padding */
  align-self: center;
  box-shadow: 0 3px 8px rgba(40, 167, 69, 0.2);
}

.teacher-detail-button:hover {
  background-color: #218838;
  transform: translateY(-2px);
}

/* Modal Overlay */
.teacher-modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.7); /* Darker overlay */
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
  opacity: 0;
  visibility: hidden;
  transition: opacity 0.3s ease, visibility 0.3s ease;
}

.teacher-modal-overlay {
  opacity: 1;
  visibility: visible;
}

/* Modal Content */
.teacher-modal-content {
  background-color: white;
  border-radius: 15px;
  box-shadow: 0 15px 40px rgba(0, 0, 0, 0.3); /* Stronger shadow */
  width: 90%;
  max-width: 750px; /* Slightly narrower for focus */
  max-height: 90vh;
  overflow-y: auto;
  position: relative;
  padding: 40px; /* Increased padding */
  transform: translateY(30px);
  opacity: 0;
  transition: transform 0.3s ease, opacity 0.3s ease;
  border: 1px solid #ddd;
}

.teacher-modal-overlay .teacher-modal-content {
  transform: translateY(0);
  opacity: 1;
}

.teacher-modal-close-button {
  position: absolute;
  top: 20px;
  right: 20px;
  background: none;
  border: none;
  color: #999;
  cursor: pointer;
  font-size: 1.8em; /* Larger close button */
  padding: 8px;
  transition: color 0.3s ease, transform 0.2s ease;
}

.teacher-modal-close-button:hover {
  color: #333;
  transform: rotate(90deg);
}

.teacher-modal-header {
  text-align: center;
  padding-bottom: 25px;
  border-bottom: 2px solid #e9ecef; /* Thicker border */
  margin-bottom: 35px;
}

.teacher-modal-avatar {
  width: 120px; /* Larger avatar in modal */
  height: 120px;
  border-radius: 50%;
  object-fit: cover;
  margin-bottom: 18px;
  border: 4px solid #007bff;
  box-shadow: 0 3px 10px rgba(0, 0, 0, 0.1);
  background-color: #eee;
}

.teacher-modal-title {
  font-size: 2.5em;
  color: #2c3e50;
  margin-bottom: 8px;
  font-weight: 700;
}

.teacher-modal-subtitle {
  font-size: 1.2em;
  color: #666;
}

.teacher-modal-body {
  padding: 0 10px;
}

.teacher-modal-section {
  background-color: #fcfdff; /* Lighter background for sections */
  border-radius: 10px;
  padding: 25px; /* More padding */
  margin-bottom: 30px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.06);
  border: 1px solid #f0f0f0;
}

.teacher-section-heading {
  font-size: 1.8em;
  color: #007bff;
  margin-bottom: 18px;
  border-bottom: 2px solid #e0e0e0;
  padding-bottom: 10px;
  font-weight: 600;
}

.teacher-info-item {
  font-size: 1.05em;
  line-height: 1.8;
  color: #444;
  margin-bottom: 10px;
  display: flex;
  justify-content: space-between;
  align-items: baseline;
}

.teacher-info-label {
  color: #333;
  font-weight: 600;
  margin-right: 15px; /* Space between label and value */
  flex-shrink: 0;
}

.teacher-modal-list {
  list-style-type: none;
  padding: 0;
  margin: 0;
}

.teacher-modal-list li {
  background-color: #ffffff;
  border: 1px solid #e9ecef;
  border-radius: 8px;
  padding: 15px 20px;
  margin-bottom: 12px;
  display: flex;
  align-items: center;
  transition: background-color 0.2s ease, box-shadow 0.2s ease;
  box-shadow: 0 1px 5px rgba(0, 0, 0, 0.03);
}

.teacher-modal-list li:last-child {
  margin-bottom: 0;
}

.teacher-modal-list li:hover {
  background-color: #f6f9fc;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

/* Course List Specific Styling */
.teacher-course-list .teacher-course-item {
  display: flex;
  align-items: center;
  gap: 20px; /* More space */
}

.teacher-course-item .teacher-course-image {
  width: 80px; /* Larger course image */
  height: 50px;
  object-fit: cover;
  border-radius: 6px;
  border: 1px solid #ddd;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.05);
}

.teacher-course-item .teacher-course-info {
  flex-grow: 1;
}

.teacher-course-item .teacher-course-name {
  font-weight: 700;
  color: #333;
  margin: 0;
  font-size: 1.2em; /* Larger course name */
}

.teacher-course-item .teacher-course-price {
  font-size: 1em;
  color: #666;
  margin: 5px 0 0;
}

/* Payment List Specific Styling */
.teacher-payment-list .teacher-payment-item p {
  margin: 4px 0;
  display: flex;
  justify-content: space-between;
  width: 100%;
}
.teacher-payment-list .teacher-payment-item strong {
  margin-right: 10px; /* Add space for labels */
  flex-shrink: 0;
}

/* Utility Classes */
.teacher-loading-message,
.teacher-error-message,
.teacher-no-data-message {
  text-align: center;
  padding: 20px;
  font-size: 1.1em;
  border-radius: 8px;
  margin-top: 20px;
  background-color: #fff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.teacher-error-message {
  color: #d9534f;
  border: 1px solid #d9534f;
  background-color: #fdf2f2;
}

.teacher-loading-message {
  color: #007bff;
  border: 1px solid #007bff;
  background-color: #f2faff;
}
.teacher-no-data-message {
  color: #888;
  border: 1px solid #ccc;
  background-color: #f9f9f9;
}

/* Responsive adjustments for the fixed width container */
@media (max-width: 1800px) {
  .teacher-students-list-content {
    width: 100%; /* Go full width with padding on smaller screens */
    padding: 20px;
  }
}

@media (max-width: 768px) {
  .teacher-students-hero {
    height: 280px;
    margin-bottom: 30px;
  }

  .teacher-hero-title {
    font-size: 2.8em;
  }

  .teacher-hero-description {
    font-size: 1.1em;
  }

  .teacher-hero-cta {
    padding: 10px 25px;
    font-size: 1em;
  }

  .teacher-section-title {
    font-size: 2em;
    margin-bottom: 30px;
  }

  .teacher-no-students-message {
    padding: 30px;
  }

  .teacher-students-grid {
    grid-template-columns: 1fr;
    gap: 20px;
  }

  .teacher-student-card {
    flex-direction: row;
    align-items: center;
    text-align: left;
    padding: 15px;
  }

  .teacher-student-avatar {
    width: 80px;
    height: 80px;
    margin: 0 20px 0 0;
  }

  .teacher-student-name {
    font-size: 1.5em;
  }

  .teacher-detail-button {
    width: auto;
    align-self: flex-start;
    margin-top: 10px;
    padding: 8px 18px;
    font-size: 0.9em;
  }

  .teacher-modal-content {
    width: 95%;
    padding: 25px;
  }

  .teacher-modal-close-button {
    font-size: 1.4em;
    top: 15px;
    right: 15px;
  }

  .teacher-modal-avatar {
    width: 90px;
    height: 90px;
  }

  .teacher-modal-title {
    font-size: 2em;
  }

  .teacher-section-heading {
    font-size: 1.5em;
  }

  .teacher-info-item {
    flex-direction: column;
    align-items: flex-start;
  }
}