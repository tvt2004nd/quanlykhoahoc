import React from "react";

export default function AdminSidebar({ currentPage, onNavigate }) {
  const menu = [
    "Dashboard",
    "Manage Teachers",
    "Manage Students",
    "Manage Courses",
    "Statistics",
  ];

  return (
    <aside className="sidebar">
      <h2>Admin Menu</h2>
      {menu.map((item) => (
        <a
          key={item}
          href="#"
          className={currentPage === item ? "active" : ""}
          onClick={() => onNavigate(item)}
        >
          {item}
        </a>
      ))}
    </aside>
  );
}
