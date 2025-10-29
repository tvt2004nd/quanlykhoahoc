import React, { useEffect, useState } from "react";
import { apiFetch } from "../../../utils/api.js";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";
import "@fortawesome/fontawesome-free/css/all.min.css";
import "./HomePage.css";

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

const ENROLLMENT_STATUS = {
  PENDING: "PENDING",
  COMPLETED: "COMPLETED",
};

export default function HomePage() {
  const [allCourses, setAllCourses] = useState([]);
  const [filteredCourses, setFilteredCourses] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentUserId, setCurrentUserId] = useState(null);
  const [isFetchingUserId, setIsFetchingUserId] = useState(false);
  const [showCourseDetailModal, setShowCourseDetailModal] = useState(false);
  const [selectedCourseForDetail, setSelectedCourseForDetail] = useState(null);

  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  useEffect(() => {
    fetchCourses();
    if (token) fetchCurrentUserId();
    else {
      setCurrentUserId(null);
      setIsFetchingUserId(false);
    }
  }, [token]);

  useEffect(() => {
    applyFiltersAndSearch();
  }, [searchTerm, selectedCategory, minPrice, maxPrice, allCourses]);

  const fetchCurrentUserId = async () => {
    setIsFetchingUserId(true);
    try {
      const userData = await apiFetch("/student/profile", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setCurrentUserId(userData.id);
    } catch (err) {
      console.error(err);
      setCurrentUserId(null);
    } finally {
      setIsFetchingUserId(false);
    }
  };

  const fetchCourses = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await apiFetch("/student/course");
      const coursesWithTeachers = await Promise.all(
        data.map(async (course) => {
          try {
            const teacherData = await apiFetch(
              `/student/course/teacher/${course.id}`
            );
            return { ...course, teacherName: teacherData.fullName };
          } catch {
            return { ...course, teacherName: "Đang cập nhật" };
          }
        })
      );
      setAllCourses(coursesWithTeachers);
      setFilteredCourses(coursesWithTeachers);
    } catch (err) {
      console.error(err);
      setError(err.message || "Không thể tải khóa học.");
    } finally {
      setIsLoading(false);
    }
  };

  const applyFiltersAndSearch = () => {
    let tempCourses = [...allCourses];
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      tempCourses = tempCourses.filter(
        (c) =>
          c.name.toLowerCase().includes(term) ||
          (c.teacherName && c.teacherName.toLowerCase().includes(term))
      );
    }
    if (selectedCategory !== "all") {
      tempCourses = tempCourses.filter((c) => c.category === selectedCategory);
    }
    const numMin = parseFloat(minPrice);
    const numMax = parseFloat(maxPrice);
    if (!isNaN(numMin) && !isNaN(numMax)) {
      tempCourses = tempCourses.filter((c) => {
        const price = parseFloat(c.price);
        return price >= numMin && price <= numMax;
      });
    }
    setFilteredCourses(tempCourses);
  };

  const getDiscountedPrice = (price, discount) => {
    return (price * (1 - discount / 100)).toFixed(0);
  };

  const isPromotionActive = (promotion) => {
    if (!promotion) return false;
    const now = new Date();
    const start = new Date(promotion.start_date);
    const end = new Date(promotion.end_date);
    return now >= start && now <= end;
  };

  const getActualCoursePrice = (course) => {
    return isPromotionActive(course.promotion)
      ? parseFloat(
          getDiscountedPrice(course.price, course.promotion.discount_value)
        )
      : parseFloat(course.price);
  };

  const getCanAddToCartStatus = (course) => {
    if (!currentUserId) return false;
    const userEnrollment = course.enrollments?.find(
      (e) =>
        e.studentId === currentUserId &&
        (e.status === ENROLLMENT_STATUS.PENDING ||
          e.status === ENROLLMENT_STATUS.COMPLETED)
    );
    return !userEnrollment;
  };

  const getAddToCartButtonText = (course) => {
    if (!token) return "Đăng nhập để mua";
    if (isFetchingUserId) return "Đang tải...";
    const userEnrollment = course.enrollments?.find(
      (e) =>
        e.studentId === currentUserId &&
        (e.status === ENROLLMENT_STATUS.PENDING ||
          e.status === ENROLLMENT_STATUS.COMPLETED)
    );
    if (!userEnrollment) return "Thêm giỏ hàng";
    if (userEnrollment.status === ENROLLMENT_STATUS.PENDING) return "Chờ duyệt";
    if (userEnrollment.status === ENROLLMENT_STATUS.COMPLETED)
      return "Đã hoàn thành";
    return "Thêm giỏ hàng";
  };

  const handleAddToCart = async (course) => {
    if (!token) {
      Swal.fire({
        title: "Bạn chưa đăng nhập!",
        icon: "warning",
      }).then(() => navigate("/login"));
      return;
    }
    if (!getCanAddToCartStatus(course)) {
      Swal.fire({
        title: "Không thể thêm vào giỏ hàng",
        text: "Bạn đã đăng ký khóa học này hoặc đã hoàn thành.",
        icon: "info",
      });
      return;
    }
    try {
      await apiFetch(`/student/create/enrollment/course/${course.id}`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({}),
      });
      Swal.fire({
        title: "Thành công!",
        text: `Đã thêm "${course.name}" vào giỏ hàng.`,
        icon: "success",
        timer: 1500,
      });
      fetchCourses();
    } catch (err) {
      console.error(err);
      Swal.fire({
        title: "Lỗi!",
        text: "Không thể thêm khóa học vào giỏ hàng.",
        icon: "error",
      });
    }
  };

  if (isLoading) return <p>Đang tải khóa học...</p>;
  if (error) return <p>Lỗi: {error}</p>;

  return (
    <div className="homepage-container">
      <div className="course-grid">
        {filteredCourses.map((course) => {
          const canAddToCart = getCanAddToCartStatus(course);
          return (
            <div key={course.id} className="course-card">
              <h3>{course.name}</h3>
              <p>Giáo viên: {course.teacherName}</p>
              <p>
                Giá:{" "}
                {isPromotionActive(course.promotion)
                  ? getDiscountedPrice(
                      course.price,
                      course.promotion.discount_value
                    )
                  : course.price}
                VND
              </p>
              <button
                onClick={() => handleAddToCart(course)}
                disabled={!canAddToCart}
                style={{
                  cursor: canAddToCart ? "pointer" : "not-allowed",
                  opacity: canAddToCart ? 1 : 0.6,
                }}
              >
                {getAddToCartButtonText(course)}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
