import { Button } from "../../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../../components/ui/table";
import { Badge } from "../../components/ui/badge";
import { getCurrentUser, logout } from "../../api/auth";
import { 
  LogOut, 
  Users, 
  UserCog, 
  Activity, 
  TrendingUp,
  Stethoscope,
  UserPlus
} from "lucide-react";

export default function AdminDashboard() {
  const user = getCurrentUser();

  const displayName = user
    ? `${user.firstName ?? ''} ${user.lastName ?? ''}`.trim() || user.email
    : 'Guest';

 
  const doctors = user?.doctors || [];
  const patients = user?.patients || [];

  const getSpecialtyBadge = (specialty: string) => {
    const specialtyColors: Record<string, string> = {
      cardiology: "bg-red-100 text-red-700 border-red-200",
      neurology: "bg-purple-100 text-purple-700 border-purple-200",
      pediatrics: "bg-blue-100 text-blue-700 border-blue-200",
      orthopedics: "bg-orange-100 text-orange-700 border-orange-200",
      general: "bg-gray-100 text-gray-700 border-gray-200",
    };
    return specialtyColors[specialty.toLowerCase()] || "bg-gray-100 text-gray-700 border-gray-200";
  };

  const getGenderBadge = (gender: string) => {
    return gender === "male" 
      ? "bg-blue-100 text-blue-700 border-blue-200"
      : "bg-pink-100 text-pink-700 border-pink-200";
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header - Sticky */}
      <div className="sticky top-0 z-10 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b">
        <div className="container mx-auto px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight">
                Admin Dashboard
              </h1>
              <p className="text-sm sm:text-base text-muted-foreground mt-1">
                Manage doctors, patients, and system operations
              </p>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-sm text-foreground hidden sm:inline">{displayName}</span>
              <Button 
                variant="destructive" 
                onClick={logout}
                size="sm"
                className="flex items-center gap-2"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Logout</span>
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-6 sm:px-6 lg:px-8 space-y-6">
        {/* Stats Grid - Mobile First */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <Card className="border-l-4 border-l-primary">
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <UserCog className="w-5 h-5 sm:w-6 sm:h-6 text-primary" />
                </div>
                <div>
                  <p className="text-xs sm:text-sm text-muted-foreground">Total Doctors</p>
                  <p className="text-xl sm:text-2xl font-bold text-foreground">{doctors.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-secondary">
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-secondary/10 rounded-lg">
                  <Users className="w-5 h-5 sm:w-6 sm:h-6 text-secondary" />
                </div>
                <div>
                  <p className="text-xs sm:text-sm text-muted-foreground">Total Patients</p>
                  <p className="text-xl sm:text-2xl font-bold text-foreground">{patients.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-success">
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-success/10 rounded-lg">
                  <Activity className="w-5 h-5 sm:w-6 sm:h-6 text-success" />
                </div>
                <div>
                  <p className="text-xs sm:text-sm text-muted-foreground">Active Today</p>
                  <p className="text-xl sm:text-2xl font-bold text-foreground">24</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-info">
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-info/10 rounded-lg">
                  <TrendingUp className="w-5 h-5 sm:w-6 sm:h-6 text-info" />
                </div>
                <div>
                  <p className="text-xs sm:text-sm text-muted-foreground">Growth</p>
                  <p className="text-xl sm:text-2xl font-bold text-foreground">+12%</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Doctors Section */}
        <Card>
          <CardHeader className="border-b">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="flex items-center gap-2">
                <Stethoscope className="w-5 h-5 text-primary" />
                <CardTitle className="text-lg sm:text-xl">Registered Doctors</CardTitle>
              </div>
              <Button size="sm" className="w-full sm:w-auto">
                <UserPlus className="w-4 h-4 mr-2" />
                Add Doctor
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="min-w-[150px]">Doctor Name</TableHead>
                    <TableHead className="hidden sm:table-cell">Email</TableHead>
                    <TableHead className="hidden md:table-cell">Phone</TableHead>
                    <TableHead>Specialty</TableHead>
                    <TableHead className="hidden lg:table-cell">Experience</TableHead>
                    <TableHead className="hidden xl:table-cell">Avg. Consult Time</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {doctors.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                        No doctors registered yet
                      </TableCell>
                    </TableRow>
                  ) : (
                    doctors.map((doctor: any) => (
                      <TableRow key={doctor.id}>
                        <TableCell className="font-medium">
                          Dr. {doctor.user?.firstName} {doctor.user?.lastName}
                        </TableCell>
                        <TableCell className="hidden sm:table-cell text-sm text-muted-foreground">
                          {doctor.user?.email}
                        </TableCell>
                        <TableCell className="hidden md:table-cell text-sm">
                          {doctor.phoneNumber || doctor.user?.phone}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className={getSpecialtyBadge(doctor.specialty)}>
                            {doctor.specialty}
                          </Badge>
                        </TableCell>
                        <TableCell className="hidden lg:table-cell text-sm">
                          {doctor.yearsOfExperience} years
                        </TableCell>
                        <TableCell className="hidden xl:table-cell text-sm text-muted-foreground">
                          {doctor.avgConsultationTime} min
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* Patients Section */}
        <Card>
          <CardHeader className="border-b">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-secondary" />
                <CardTitle className="text-lg sm:text-xl">Registered Patients</CardTitle>
              </div>
              <Button size="sm" variant="secondary" className="w-full sm:w-auto">
                <UserPlus className="w-4 h-4 mr-2" />
                Add Patient
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="min-w-[150px]">Patient Name</TableHead>
                    <TableHead className="hidden sm:table-cell">Email</TableHead>
                    <TableHead className="hidden md:table-cell">National ID</TableHead>
                    <TableHead>Gender</TableHead>
                    <TableHead className="hidden lg:table-cell">Date of Birth</TableHead>
                    <TableHead className="hidden xl:table-cell">Emergency Contact</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {patients.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                        No patients registered yet
                      </TableCell>
                    </TableRow>
                  ) : (
                    patients.map((patient: any) => (
                      <TableRow key={patient.id}>
                        <TableCell className="font-medium">
                          {patient.user?.firstName} {patient.user?.lastName}
                        </TableCell>
                        <TableCell className="hidden sm:table-cell text-sm text-muted-foreground">
                          {patient.user?.email}
                        </TableCell>
                        <TableCell className="hidden md:table-cell text-sm font-mono">
                          {patient.nationalId}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className={getGenderBadge(patient.gender)}>
                            {patient.gender}
                          </Badge>
                        </TableCell>
                        <TableCell className="hidden lg:table-cell text-sm">
                          {new Date(patient.dateOfBirth).toLocaleDateString()}
                        </TableCell>
                        <TableCell className="hidden xl:table-cell text-sm text-muted-foreground">
                          {patient.emergencyContact}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
