/* TeacherHeader.css */

.teacher-navbar {
    position: fixed; /* Cố định header */
    top: 0;
    left: 0;
    width: 100%; /* Chiếm toàn bộ chiều rộng */
    height: 60px; /* Chiều cao cố định */
    background-color: #343a40; /* Màu nền tối */
    color: white;
    display: flex;
    justify-content: space-between; /* Căn giữa các mục sang hai bên */
    align-items: center; /* Căn giữa theo chiều dọc */
    padding: 0 20px;
    box-shadow: 0 2px 5px rgba(0, 0, 0, 0.2); /* Thêm đổ bóng */
    z-index: 1000; /* Đảm bảo header nằm trên các nội dung khác */
    box-sizing: border-box; /* Đảm bảo padding không làm tăng chiều rộng */
}

.teacher-navbar-left {
    display: flex;
    align-items: center;
}

.teacher-logo {
    display: flex;
    align-items: center;
    font-size: 1.5em;
    font-weight: bold;
    cursor: pointer;
    margin-right: 30px;
    color: #e9ecef; /* Màu logo */
}

.teacher-logo svg {
    margin-right: 8px;
    color: #007bff; /* Màu icon */
}

.teacher-nav-links {
    display: flex;
    gap: 25px; /* Khoảng cách giữa các link */
}

.nav-item {
    color: #e9ecef;
    text-decoration: none;
    font-size: 1em;
    padding: 5px 0;
    transition: color 0.3s ease, border-bottom 0.3s ease;
    display: flex;
    align-items: center;
}

.nav-item:hover,
.nav-item.active {
    color: #007bff;
    border-bottom: 2px solid #007bff;
}

.nav-item svg {
    margin-right: 8px;
}

.teacher-navbar-right {
    position: relative; /* Để dropdown menu có thể định vị tương đối */
}

.profile-dropdown {
    position: relative;
}

.profile-toggle {
    background: none;
    border: none;
    color: white;
    cursor: pointer;
    display: flex;
    align-items: center;
    padding: 5px 10px;
    border-radius: 5px;
    transition: background-color 0.3s ease;
}

.profile-toggle:hover {
    background-color: rgba(255, 255, 255, 0.1);
}

.teacher-avatar {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    object-fit: cover;
    margin-right: 10px;
    border: 2px solid #007bff;
}

.teacher-name {
    margin-right: 10px;
    font-weight: 600;
}

.profile-toggle svg {
    transition: transform 0.3s ease;
}

.profile-toggle svg.rotate {
    transform: rotate(180deg);
}

.dropdown-menu {
    position: absolute;
    top: calc(100% + 10px); /* Cách nút toggle 10px */
    right: 0;
    background-color: white;
    border-radius: 5px;
    box-shadow: 0 4px 10px rgba(0, 0, 0, 0.15);
    min-width: 180px;
    overflow: hidden; /* Đảm bảo item không tràn ra ngoài */
    z-index: 1001; /* Trên header */
}

.dropdown-item {
    display: flex;
    align-items: center;
    padding: 12px 15px;
    color: #333;
    text-decoration: none;
    font-size: 0.95em;
    background: none; /* Reset button default style */
    border: none;
    width: 100%;
    text-align: left;
    cursor: pointer;
    transition: background-color 0.2s ease;
}

.dropdown-item:hover {
    background-color: #f0f0f0;
    color: #007bff;
}

.dropdown-item svg {
    margin-right: 10px;
    color: #666;
}

.dropdown-item:hover svg {
    color: #007bff;
}

.logout-button-dropdown {
    border-top: 1px solid #eee; /* Đường kẻ phân cách */
    color: #dc3545; /* Màu đỏ cho logout */
}
.logout-button-dropdown:hover {
    background-color: #ffeaea; /* Nền đỏ nhạt khi hover */
    color: #dc3545;
}


/* --- Responsive Header --- */
@media (max-width: 992px) {
    .teacher-nav-links {
        gap: 15px;
    }
    .teacher-logo {
        margin-right: 20px;
        font-size: 1.3em;
    }
    .nav-item {
        font-size: 0.95em;
    }
}

@media (max-width: 768px) {
    .teacher-navbar {
        padding: 0 15px;
        height: 55px; /* Giảm chiều cao header */
    }
    .teacher-navbar-left {
        flex-grow: 1; /* Cho phép phần trái chiếm nhiều không gian hơn */
        justify-content: space-between; /* Căn giữa logo và nav-links */
    }
    .teacher-logo {
        font-size: 1.2em;
        margin-right: 0; /* Loại bỏ margin-right */
    }
    .teacher-nav-links {
        display: none; /* Ẩn các link nav chính trên màn hình nhỏ */
    }
    /* Có thể thêm icon menu để mở/đóng nav links trên di động */
    .teacher-avatar {
        width: 35px;
        height: 35px;
    }
    .teacher-name {
        display: none; /* Ẩn tên giáo viên trên mobile, chỉ hiển thị avatar */
    }
    .profile-toggle {
        padding: 5px; /* Giảm padding nút profile */
    }
    .dropdown-menu {
        top: calc(100% + 5px); /* Điều chỉnh vị trí dropdown */
    }
}

@media (max-width: 576px) {
    .teacher-navbar {
        height: 50px;
    }
    .teacher-logo {
        font-size: 1.1em;
    }
}