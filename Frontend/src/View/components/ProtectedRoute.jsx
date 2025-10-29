import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";

const ProtectedRoute = ({ children, allowedRoles = [] }) => {
  const { token, roles, loading } = useAuth();

  if (loading) return <div>Đang tải...</div>;

  if (!token) {
    // chưa đăng nhập
    return <Navigate to="/login" replace />;
  }

  // Kiểm tra quyền (role)
  if (
    allowedRoles.length > 0 &&
    !roles.some((r) => allowedRoles.includes(r.authority))
  ) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default ProtectedRoute;
