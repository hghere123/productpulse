import { Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute, { roleHomeMap } from "./components/ProtectedRoute.jsx";
import { useAuth } from "./context/AuthContext.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import SignupPage from "./pages/SignupPage.jsx";
import ChefDashboardPage from "./pages/ChefDashboardPage.jsx";
import ResidentFeedPage from "./pages/ResidentFeedPage.jsx";
import ResidentOrdersPage from "./pages/ResidentOrdersPage.jsx";
import RiderDashboardPage from "./pages/RiderDashboardPage.jsx";

function HomeRedirect() {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="centered-page">Preparing your home-chef network...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <Navigate to={roleHomeMap[user.role]} replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomeRedirect />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route
        path="/chef/dashboard"
        element={
          <ProtectedRoute allow="CHEF">
            <ChefDashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/resident/feed"
        element={
          <ProtectedRoute allow="RESIDENT">
            <ResidentFeedPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/resident/orders"
        element={
          <ProtectedRoute allow="RESIDENT">
            <ResidentOrdersPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/rider/dashboard"
        element={
          <ProtectedRoute allow="RIDER">
            <RiderDashboardPage />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
