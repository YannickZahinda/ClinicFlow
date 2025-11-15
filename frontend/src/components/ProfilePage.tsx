import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { getCurrentUser } from "../api/auth";
import { useNavigate } from "react-router-dom";
import { 
  User, 
  Mail, 
  Phone, 
  Calendar, 
  Briefcase,
  Stethoscope,
  Users,
  Shield,
  ArrowLeft,
  Edit
} from "lucide-react";

export default function ProfilePage() {
  const user = getCurrentUser();
  const navigate = useNavigate();

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="p-8 text-center">
            <User className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-gray-900 mb-2">No User Data</h2>
            <p className="text-gray-600 mb-6">Unable to load profile information</p>
            <Button onClick={() => navigate('/dashboard')} className="w-full">
              Return to Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'doctor':
        return <Stethoscope className="w-5 h-5" />;
      case 'patient':
        return <Users className="w-5 h-5" />;
      case 'admin':
        return <Shield className="w-5 h-5" />;
      case 'receptionist':
        return <Briefcase className="w-5 h-5" />;
      default:
        return <User className="w-5 h-5" />;
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'doctor':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'patient':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'admin':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'receptionist':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => navigate('/dashboard')}
                className="hover:bg-gray-100"
              >
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">My Profile</h1>
                <p className="text-gray-600 mt-1 text-sm sm:text-base">
                  Manage your account information and preferences
                </p>
              </div>
            </div>
            <Button variant="outline" className="hidden sm:flex items-center gap-2">
              <Edit className="w-4 h-4" />
              Edit Profile
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-6 sm:py-8">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Profile Overview Card */}
          <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200">
            <CardContent className="p-6">
              <div className="flex flex-col sm:flex-row items-center gap-6">
                {/* Avatar */}
                <div className="w-20 h-20 bg-blue-600 rounded-full flex items-center justify-center text-white text-2xl font-bold">
                  {user.firstName?.[0]}{user.lastName?.[0]}
                </div>
                
                {/* User Info */}
                <div className="flex-1 text-center sm:text-left">
                  <h2 className="text-2xl font-bold text-gray-900">
                    {user.firstName} {user.lastName}
                  </h2>
                  <div className="flex items-center justify-center sm:justify-start gap-2 mt-2">
                    <Badge className={`${getRoleColor(user.role)} flex items-center gap-1 px-3 py-1`}>
                      {getRoleIcon(user.role)}
                      <span className="capitalize">{user.role}</span>
                    </Badge>
                    <span className="text-sm text-gray-600">
                      Member since {user.createdAt ? new Date(user.createdAt).toLocaleDateString('en-US', { 
                        year: 'numeric', 
                        month: 'long' 
                      }) : 'Unknown'}
                    </span>
                  </div>
                </div>
                
                {/* Quick Actions */}
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" className="sm:hidden">
                    <Edit className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Personal Information */}
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-xl font-semibold flex items-center gap-2">
                <User className="w-5 h-5 text-blue-600" />
                Personal Information
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* First Name */}
                <div className="space-y-3 p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4 text-gray-500" />
                    <label className="text-sm font-medium text-gray-700">First Name</label>
                  </div>
                  <p className="text-lg font-semibold text-gray-900">{user.firstName}</p>
                </div>

                {/* Last Name */}
                <div className="space-y-3 p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4 text-gray-500" />
                    <label className="text-sm font-medium text-gray-700">Last Name</label>
                  </div>
                  <p className="text-lg font-semibold text-gray-900">{user.lastName}</p>
                </div>

                {/* Email */}
                <div className="space-y-3 p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-gray-500" />
                    <label className="text-sm font-medium text-gray-700">Email Address</label>
                  </div>
                  <p className="text-lg font-semibold text-gray-900 break-all">{user.email}</p>
                </div>

                {/* Phone */}
                <div className="space-y-3 p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-gray-500" />
                    <label className="text-sm font-medium text-gray-700">Phone Number</label>
                  </div>
                  <p className="text-lg font-semibold text-gray-900">
                    {user.phone || (
                      <span className="text-gray-500 italic">Not provided</span>
                    )}
                  </p>
                </div>

                {/* Role */}
                <div className="space-y-3 p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <Briefcase className="w-4 h-4 text-gray-500" />
                    <label className="text-sm font-medium text-gray-700">Role</label>
                  </div>
                  <Badge className={`${getRoleColor(user.role)} text-sm font-medium px-3 py-1`}>
                    {getRoleIcon(user.role)}
                    <span className="ml-1 capitalize">{user.role}</span>
                  </Badge>
                </div>

                {/* Account Created */}
                <div className="space-y-3 p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-gray-500" />
                    <label className="text-sm font-medium text-gray-700">Account Created</label>
                  </div>
                  <p className="text-lg font-semibold text-gray-900">
                    {user.createdAt ? new Date(user.createdAt).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    }) : 'Unknown'}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Role-specific Information */}
          {user.role === 'doctor' && (
            <Card>
              <CardHeader className="pb-4">
                <CardTitle className="text-xl font-semibold flex items-center gap-2">
                  <Stethoscope className="w-5 h-5 text-blue-600" />
                  Professional Information
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-3 p-4 bg-blue-50 rounded-lg border border-blue-200">
                    <label className="text-sm font-medium text-blue-700">Specialty</label>
                    <p className="text-lg font-semibold text-gray-900">Cardiologist</p>
                  </div>
                  <div className="space-y-3 p-4 bg-blue-50 rounded-lg border border-blue-200">
                    <label className="text-sm font-medium text-blue-700">Years of Experience</label>
                    <p className="text-lg font-semibold text-gray-900">8 years</p>
                  </div>
                  <div className="space-y-3 p-4 bg-blue-50 rounded-lg border border-blue-200">
                    <label className="text-sm font-medium text-blue-700">License Number</label>
                    <p className="text-lg font-semibold text-gray-900">MED-123456</p>
                  </div>
                  <div className="space-y-3 p-4 bg-blue-50 rounded-lg border border-blue-200">
                    <label className="text-sm font-medium text-blue-700">Department</label>
                    <p className="text-lg font-semibold text-gray-900">Cardiology</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {user.role === 'patient' && (
            <Card>
              <CardHeader className="pb-4">
                <CardTitle className="text-xl font-semibold flex items-center gap-2">
                  <Users className="w-5 h-5 text-green-600" />
                  Medical Information
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-3 p-4 bg-green-50 rounded-lg border border-green-200">
                    <label className="text-sm font-medium text-green-700">Blood Type</label>
                    <p className="text-lg font-semibold text-gray-900">O+</p>
                  </div>
                  <div className="space-y-3 p-4 bg-green-50 rounded-lg border border-green-200">
                    <label className="text-sm font-medium text-green-700">Primary Physician</label>
                    <p className="text-lg font-semibold text-gray-900">Dr. Smith</p>
                  </div>
                  <div className="space-y-3 p-4 bg-green-50 rounded-lg border border-green-200">
                    <label className="text-sm font-medium text-green-700">Last Checkup</label>
                    <p className="text-lg font-semibold text-gray-900">March 15, 2024</p>
                  </div>
                  <div className="space-y-3 p-4 bg-green-50 rounded-lg border border-green-200">
                    <label className="text-sm font-medium text-green-700">Insurance Provider</label>
                    <p className="text-lg font-semibold text-gray-900">Blue Cross</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {user.role === 'receptionist' && (
            <Card>
              <CardHeader className="pb-4">
                <CardTitle className="text-xl font-semibold flex items-center gap-2">
                  <Briefcase className="w-5 h-5 text-purple-600" />
                  Work Information
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-3 p-4 bg-purple-50 rounded-lg border border-purple-200">
                    <label className="text-sm font-medium text-purple-700">Shift</label>
                    <p className="text-lg font-semibold text-gray-900">Morning (8AM - 4PM)</p>
                  </div>
                  <div className="space-y-3 p-4 bg-purple-50 rounded-lg border border-purple-200">
                    <label className="text-sm font-medium text-purple-700">Department</label>
                    <p className="text-lg font-semibold text-gray-900">Front Desk</p>
                  </div>
                  <div className="space-y-3 p-4 bg-purple-50 rounded-lg border border-purple-200">
                    <label className="text-sm font-medium text-purple-700">Employee ID</label>
                    <p className="text-lg font-semibold text-gray-900">REC-789012</p>
                  </div>
                  <div className="space-y-3 p-4 bg-purple-50 rounded-lg border border-purple-200">
                    <label className="text-sm font-medium text-purple-700">Supervisor</label>
                    <p className="text-lg font-semibold text-gray-900">Dr. Johnson</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 pt-4">
            <Button className="flex-1 bg-blue-600 hover:bg-blue-700">
              Update Profile
            </Button>
            <Button variant="outline" className="flex-1">
              Change Password
            </Button>
            <Button variant="outline" className="flex-1">
              Privacy Settings
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}