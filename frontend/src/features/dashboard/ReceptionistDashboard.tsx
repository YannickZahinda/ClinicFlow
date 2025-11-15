import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { Button } from "../../components/ui/button";
import { LogOut } from "lucide-react";
import { logout, getCurrentUser } from "../../api/auth";

export default function ReceptionistDashboard() {
  const user= getCurrentUser();

  return (
    <div className="p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold tracking-tight">Receptionist Dashboard</h1>
          <p className="text-gray-600 mt-2">
            Welcome back! Manage patients, doctors, visits, and system configurations.
          </p>
        </div>

        <Button 
          variant="destructive" 
          onClick={logout}
          className="flex items-center gap-2"
        >
          <LogOut className="w-4 h-4" />
          Logout
        </Button>
      </div>

      <Card className="max-w-xl shadow-sm hover:shadow-md transition-shadow">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-xl font-semibold">Your Profile</CardTitle>

        </CardHeader>

        <CardContent className="space-y-4">
          <div className="flex flex-col space-y-1">
            <span className="text-sm text-gray-500">Full Name</span>
            <span className="font-medium text-gray-900">
              {user?.firstName} {user?.lastName}
            </span>
          </div>

          <div className="flex flex-col space-y-1">
            <span className="text-sm text-gray-500">Email</span>
            <span className="font-medium text-gray-900">{user?.email}</span>
          </div>

          <div className="flex flex-col space-y-1">
            <span className="text-sm text-gray-500">Role</span>
            <span className="font-medium text-gray-900 capitalize">{user?.role}</span>
          </div>
        </CardContent>
      </Card>

      {/* Quick Shortcuts */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4">
        <Card className="p-4 cursor-pointer hover:shadow-md transition-shadow">
          <CardTitle className="text-lg">Manage Patients</CardTitle>
          <p className="text-sm text-gray-600 mt-1">
            Register, view and update patient information.
          </p>
        </Card>

        <Card className="p-4 cursor-pointer hover:shadow-md transition-shadow">
          <CardTitle className="text-lg">Doctors & Visits</CardTitle>
          <p className="text-sm text-gray-600 mt-1">
            Check schedules, appointments and doctor details.
          </p>
        </Card>

        <Card className="p-4 cursor-pointer hover:shadow-md transition-shadow">
          <CardTitle className="text-lg">System Configurations</CardTitle>
          <p className="text-sm text-gray-600 mt-1">
            Update settings and manage system preferences.
          </p>
        </Card>
      </div>
    </div>
  );
}
