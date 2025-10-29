import React from "react";
import "./StudentFooter.css";

export default function StudentFooter() {
  return (
    <footer className="student-footer">
      <div className="student-footer-content">
        <div className="student-footer-columns">
          {/* Cột 1: Thông tin chung */}
          <div className="student-footer-col student-footer-about">
            <h4 className="student-footer-title">E-Learning Platform</h4>
            <p className="student-footer-description">
              Nền tảng học tập trực tuyến hàng đầu, cung cấp các khóa học chất
              lượng cao từ các chuyên gia hàng đầu. Khám phá tri thức mới và
              nâng cao kỹ năng của bạn ngay hôm nay.
            </p>
            <p className="student-footer-copyright">
              © 2024 Khoa Học Việt. All Rights Reserved.
            </p>
          </div>

          {/* Cột 2: Danh mục Khóa học */}
          <div className="student-footer-col">
            <h4 className="student-footer-title">Danh mục</h4>
            <ul className="student-footer-links-list">
              <li>
                <a href="/courses/it">Công Nghệ Thông Tin</a>
              </li>
              <li>
                <a href="/courses/math">Toán Đại Cương</a>
              </li>
              <li>
                <a href="/courses/english">Tiếng Anh</a>
              </li>
              <li>
                <a href="/courses/science">Khoa học</a>
              </li>
              <li>
                <a href="/courses/art">Nghệ thuật</a>
              </li>
              <li>
                <a href="/courses/more">Khác</a>
              </li>
            </ul>
          </div>

          {/* Cột 3: Hỗ trợ và Liên kết nhanh */}
          <div className="student-footer-col">
            <h4 className="student-footer-title">Hỗ trợ</h4>
            <ul className="student-footer-links-list">
              <li>
                <a href="/contact">Liên hệ chúng tôi</a>
              </li>
              <li>
                <a href="/help-center">Trung tâm Trợ giúp</a>
              </li>
              <li>
                <a href="/terms">Điều khoản Dịch vụ</a>
              </li>
              <li>
                <a href="/privacy">Chính sách Bảo mật</a>
              </li>
              <li>
                <a href="/about">Về chúng tôi</a>
              </li>
            </ul>
          </div>

          {/* Cột 4: Thông tin Liên hệ và Mạng xã hội */}
          <div className="student-footer-col student-footer-contact">
            <h4 className="student-footer-title">Theo dõi chúng tôi</h4>
            <div className="student-footer-contact-info">
              <p>
                <i className="fas fa-map-marker-alt"></i> Tòa nhà A, 123 Đường
                Công Nghệ, Hà Nội
              </p>
              <p>
                <i className="fas fa-phone-alt"></i> (84) 123 456 789
              </p>
              <p>
                <i className="fas fa-envelope"></i> support@elearning.vn
              </p>
            </div>
            <div className="student-footer-social">
              <a href="https://facebook.com" aria-label="Facebook">
                <i className="fab fa-facebook-f"></i>
              </a>
              <a href="https://twitter.com" aria-label="Twitter">
                <i className="fab fa-twitter"></i>
              </a>
              <a href="https://linkedin.com" aria-label="LinkedIn">
                <i className="fab fa-linkedin-in"></i>
              </a>
              <a href="https://instagram.com" aria-label="Instagram">
                <i className="fab fa-instagram"></i>
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
