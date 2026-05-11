import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function ProtectedRoute({ allow, children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <div className="centered-page">Loading your kitchen dashboard...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (allow && user.role !== allow) {
    return <Navigate to={roleHomeMap[user.role]} replace />;
  }

  return children;
}

export const roleHomeMap = {
  CHEF: "/chef/dashboard",
  RESIDENT: "/resident/feed",
  RIDER: "/rider/dashboard"
};
