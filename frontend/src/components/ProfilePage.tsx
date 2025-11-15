import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { getCurrentUser } from "../api/auth";
import { useNavigate } from "react-router-dom";

export default function ProfilePage() {
  const user = getCurrentUser();
  const navigate = useNavigate();

  if (!user) {
    return (
      <div className="p-6">
        <Card>
          <CardContent className="p-6">
            <p className="text-center text-muted-foreground">No user data found</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold cursor-pointer" onClick={() => navigate('/dashboard')}>My Profile</h1>
        <p className="text-gray-600 mt-2">View and manage your account information</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-xl">Personal Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-500">First Name</label>
              <p className="text-lg font-medium">{user.firstName}</p>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-500">Last Name</label>
              <p className="text-lg font-medium">{user.lastName}</p>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-500">Email Address</label>
              <p className="text-lg font-medium">{user.email}</p>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-500">Phone Number</label>
              <p className="text-lg font-medium">{user.phone || 'Not provided'}</p>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-500">Role</label>
              <p className="text-lg font-medium capitalize">{user.role}</p>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-500">Account Created</label>
              <p className="text-lg font-medium">
                {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'Unknown'}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Role-specific information can be added here */}
      {user.role === 'doctor' && (
        <Card>
          <CardHeader>
            <CardTitle className="text-xl">Professional Information</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">Doctor-specific details will be shown here</p>
          </CardContent>
        </Card>
      )}

      {user.role === 'patient' && (
        <Card>
          <CardHeader>
            <CardTitle className="text-xl">Medical Information</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">Patient-specific details will be shown here</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}