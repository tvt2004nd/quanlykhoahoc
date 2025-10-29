// src/View/components/ProtectedRoute.jsx
import React from "react";
import { Navigate } from "react-router-dom";

export default function ProtectedRoute({ allowedRoles, children }) {
  const token = localStorage.getItem("token");
  const roles = JSON.parse(localStorage.getItem("roles") || "[]");

  // Nếu chưa đăng nhập
  if (!token) return <Navigate to="/login" />;

  // Nếu không có quyền
  const hasPermission = allowedRoles.some((role) => roles.includes(role));
  if (!hasPermission) return <Navigate to="/login" />;

  return children;
}
