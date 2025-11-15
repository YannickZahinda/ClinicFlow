import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import LoginPage from "../features/auth/pages/LoginPage";
import RegisterPage from "../features/auth/pages/RegisterPage";
import DashboardLayout from "../components/layout/DashboardLayout";
import AdminDashboard from "../features/dashboard/AdminDashboard";
import DoctorDashboard from "../features/dashboard/DoctorDashboard";
import ReceptionistDashboard from "../features/dashboard/ReceptionistDashboard";
import PatientDashboard from "../features/dashboard/PatientDashboard";
import ProfilePage from "../components/ProfilePage";
import ManagePatientsPage from "../components/ManagePatients";

export default function AppRoutes() {
  const { user, isLoading } = useAuth();
  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  const getDashboard = () => {
    if (!user) {
      console.log("❌ [APP_ROUTES] No user, redirecting to login");
      return <Navigate to="/login" replace />;
    }

    console.log("✅ [APP_ROUTES] User role:", user.role);

    switch (user.role) {
      case "admin":
        return <AdminDashboard />;
      case "doctor":
        return <DoctorDashboard />;
      case "receptionist":
        return <ReceptionistDashboard />;
      case "patient":
        return <PatientDashboard />;
      default:
        console.log("❌ [APP_ROUTES] Unknown role");
        return <Navigate to="/login" replace />;
    }
  };

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/login"
          element={user ? <Navigate to="/dashboard" replace /> : <LoginPage />}
        />
        <Route
          path="/register"
          element={
            user ? <Navigate to="/dashboard" replace /> : <RegisterPage />
          }
        />
        <Route
          path="/dashboard"
          element={
            user ? (
              <DashboardLayout>{getDashboard()}</DashboardLayout>
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
        <Route
          path="/profile"
          element={
            user ? (
              <DashboardLayout>
                <ProfilePage />
              </DashboardLayout>
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
        <Route
          path="/manage-patients"
          element={
            user ? (
              <DashboardLayout>
                <ManagePatientsPage />
              </DashboardLayout>
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
        <Route
          path="*"
          element={<Navigate to={user ? "/dashboard" : "/login"} replace />}
        />
      </Routes>
    </BrowserRouter>
  );
}
