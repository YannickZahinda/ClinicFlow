import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import DashboardLayout from "../components/layout/DashboardLayout";
import LoginPage from "../features/auth/pages/LoginPage";
import RegisterPage from "../features/auth/pages/RegisterPage";
import AdminDashboard from "../features/dashboard/AdminDashboard";
import DoctorDashboard from "../features/dashboard/DoctorDashboard";
import ReceptionistDashboard from "../features/dashboard/ReceptionistDashboard";
import PatientDashboard from "../features/dashboard/PatientDashboard";
import { useAuth } from "../hooks/useAuth";

export default function AppRoutes() {
  const { user, loading } = useAuth();
  const token = localStorage.getItem("access_token");

  console.log('getDashboard - user object:', user);
  console.log('getDashboard - user.role:', user?.role);
  console.log('getDashboard - user.data?.role:', user?.data?.role);

  const getDashboard = () => {
    switch (user?.role) {
      case 'admin':
        return <AdminDashboard />;
      case 'doctor':
        return <DoctorDashboard />;
      case 'receptionist':
        return <ReceptionistDashboard />;
      case 'patient':
        return <PatientDashboard />;
      default:
        return <Navigate to="/login" replace />;
    }
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route
          path="/dashboard"
          element={
            token && user ? (  // ✅ Check both token AND user
              <DashboardLayout>{getDashboard()}</DashboardLayout>
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}