import { useState, useEffect } from "react";
import { Button } from "../../components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";
import { Badge } from "../../components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../components/ui/table";
import {
  Users,
  Calendar,
  FileText,
  Stethoscope,
  BarChart3,
  Activity,
  Clock,
  AlertCircle,
  CheckCircle2,
  Eye,
  User,
  ListOrdered,
  MoreHorizontal,
} from "lucide-react";
import { getCurrentUser } from "../../api/auth";
import { visitsApi, patientsApi, doctorsApi } from "../../api";
import type { Visit, Patient, Doctor } from "../../api";
import { useToast } from "../../hooks/use-toast";

export default function DoctorDashboard() {
  // const navigate = useNavigate();
  const { toast } = useToast();
  const user = getCurrentUser();
  const [visits, setVisits] = useState<Visit[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [visitsLoading, setVisitsLoading] = useState(false);

  // const displayName = user
  //   ? `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim() || user.email
  //   : "Guest";

  useEffect(() => {
    loadVisits();
    loadPatients();
    loadDoctors();
  }, []);

  const loadVisits = async () => {
    try {
      setVisitsLoading(true);
      const data = await visitsApi.getAll();
      setVisits(data);
    } catch (error: any) {
      console.error("❌ [DOCTOR] Failed to load visits:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to load visits",
        variant: "destructive",
      });
    } finally {
      setVisitsLoading(false);
    }
  };

  const loadPatients = async () => {
    try {
      const data = await patientsApi.getAll();
      setPatients(data);
    } catch (error: any) {
      console.error("❌ [DOCTOR] Failed to load patients:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to load patients",
        variant: "destructive",
      });
    }
  };

  const loadDoctors = async () => {
    try {
      const data = await doctorsApi.getAll();
      setDoctors(data);
    } catch (error: any) {
      console.error("❌ [DOCTOR] Failed to load doctors:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to load doctors",
        variant: "destructive",
      });
    }
  };

  // Calculate stats from real data
  const todaysVisits = visits.filter((visit) => {
    const today = new Date().toDateString();
    const visitDate = new Date(
      visit.scheduledAt || visit.createdAt
    ).toDateString();
    return today === visitDate;
  });

  const waitingVisits = visits.filter((visit) => visit.status === "waiting");
  const completedVisits = visits.filter(
    (visit) => visit.status === "completed"
  );
  const urgentVisits = visits.filter(
    (visit) =>
      visit.triageLevel === "critical" || visit.triageLevel === "urgent"
  );

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      waiting: {
        variant: "secondary" as const,
        className: "bg-yellow-100 text-yellow-800 text-xs",
      },
      in_consultation: {
        variant: "default" as const,
        className: "bg-blue-100 text-blue-800 text-xs",
      },
      completed: {
        variant: "default" as const,
        className: "bg-green-100 text-green-800 text-xs",
      },
      missed: {
        variant: "destructive" as const,
        className: "bg-red-100 text-red-800 text-xs",
      },
    };

    const config =
      statusConfig[status as keyof typeof statusConfig] || statusConfig.waiting;

    return (
      <Badge variant={config.variant} className={config.className}>
        {status.replace("_", " ")}
      </Badge>
    );
  };

  const getTriageBadge = (triage: string) => {
    const triageConfig = {
      critical: {
        className: "bg-red-100 text-red-800 border-red-300 text-xs",
        icon: AlertCircle,
      },
      urgent: {
        className: "bg-orange-100 text-orange-800 border-orange-300 text-xs",
        icon: Clock,
      },
      normal: {
        className: "bg-green-100 text-green-800 border-green-300 text-xs",
        icon: CheckCircle2,
      },
    };

    const config =
      triageConfig[triage as keyof typeof triageConfig] || triageConfig.normal;
    const Icon = config.icon;

    return (
      <Badge variant="outline" className={config.className}>
        <Icon className="w-3 h-3 mr-1" />
        <span className="hidden xs:inline">{triage}</span>
      </Badge>
    );
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header - Mobile First */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40 shadow-sm">
        <div className="px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <Stethoscope className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-gray-900 sm:text-xl">
                  Doctor Dashboard
                </h1>
                <p className="text-xs text-gray-600 sm:text-sm">
                  Dr. {user?.firstName}
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={loadVisits}
                disabled={visitsLoading}
                className="hidden xs:flex items-center gap-1"
              >
                <Eye className="w-4 h-4" />
                <span className="hidden sm:inline">Refresh</span>
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="xs:hidden"
              >
                <MoreHorizontal className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-3 sm:px-4 py-4 space-y-4 sm:space-y-6">
        {/* Stats Grid - Mobile First */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 lg:grid-cols-4 sm:gap-4">
          <Card className="border-l-4 border-l-blue-500">
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs sm:text-sm font-medium text-gray-600">
                    Today
                  </p>
                  <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mt-1">
                    {todaysVisits.length}
                  </h3>
                </div>
                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-blue-100 flex items-center justify-center">
                  <Calendar className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-green-500">
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs sm:text-sm font-medium text-gray-600">
                    Patients
                  </p>
                  <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mt-1">
                    {patients.length}
                  </h3>
                </div>
                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-green-100 flex items-center justify-center">
                  <Users className="w-4 h-4 sm:w-5 sm:h-5 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-yellow-500">
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs sm:text-sm font-medium text-gray-600">
                    Waiting
                  </p>
                  <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mt-1">
                    {waitingVisits.length}
                  </h3>
                </div>
                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-yellow-100 flex items-center justify-center">
                  <Clock className="w-4 h-4 sm:w-5 sm:h-5 text-yellow-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-red-500">
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs sm:text-sm font-medium text-gray-600">
                    Urgent
                  </p>
                  <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mt-1">
                    {urgentVisits.length}
                  </h3>
                </div>
                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-red-100 flex items-center justify-center">
                  <AlertCircle className="w-4 h-4 sm:w-5 sm:h-5 text-red-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Profile and Actions - Mobile Stack */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
          {/* Profile Card */}
          <Card className="lg:col-span-1">
            <CardHeader className="pb-3">
              <CardTitle className="text-base sm:text-lg font-semibold flex items-center gap-2">
                <Activity className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600" />
                Your Profile
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <span className="text-xs font-medium text-gray-500">Name</span>
                <p className="text-sm font-semibold text-gray-900">
                  Dr. {user?.firstName} {user?.lastName}
                </p>
              </div>

              <div>
                <span className="text-xs font-medium text-gray-500">Email</span>
                <p className="text-sm text-gray-900 break-all">
                  {user?.email}
                </p>
              </div>

              <div>
                <span className="text-xs font-medium text-gray-500">Role</span>
                <Badge className="bg-blue-100 text-blue-800 text-xs">
                  {user?.role}
                </Badge>
              </div>

              <div>
                <span className="text-xs font-medium text-gray-500">Colleagues</span>
                <p className="text-sm font-semibold text-gray-900">
                  {doctors.length - 1}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <div className="lg:col-span-2 space-y-4 sm:space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-lg sm:text-xl font-semibold text-gray-900">
                Quick Actions
              </h2>
              <Button
                variant="outline"
                size="sm"
                onClick={loadVisits}
                disabled={visitsLoading}
                className="hidden sm:flex items-center gap-2"
              >
                <Eye className="w-4 h-4" />
                Refresh Data
              </Button>
            </div>
            
            {/* Actions Grid - Responsive */}
            <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
              {[
                {
                  icon: Users,
                  title: "My Patients",
                  description: "View patient list and histories",
                  count: patients.length,
                  color: "blue"
                },
                {
                  icon: Calendar,
                  title: "Today's Schedule",
                  description: "Manage appointments",
                  count: todaysVisits.length,
                  color: "green"
                },
                {
                  icon: FileText,
                  title: "Medical Records",
                  description: "Access patient records",
                  color: "purple"
                },
                {
                  icon: Stethoscope,
                  title: "Consultations",
                  description: "Patient consultations",
                  count: waitingVisits.length,
                  color: "indigo"
                },
                {
                  icon: BarChart3,
                  title: "Reports",
                  description: "Generate medical reports",
                  count: completedVisits.length,
                  color: "orange"
                },
                {
                  icon: User,
                  title: "Colleagues",
                  description: "View other doctors",
                  count: doctors.length - 1,
                  color: "pink"
                }
              ].map((action, index) => (
                <Card
                  key={index}
                  className="cursor-pointer hover:shadow-md transition-all border-2 border-transparent hover:border-gray-200"
                >
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <div className={`w-10 h-10 rounded-lg bg-${action.color}-100 flex items-center justify-center`}>
                        <action.icon className={`w-5 h-5 text-${action.color}-600`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-sm font-semibold text-gray-900 truncate">
                          {action.title}
                        </h3>
                        <p className="text-xs text-gray-600 mt-1 line-clamp-2">
                          {action.description}
                        </p>
                        {action.count !== undefined && (
                          <div className={`mt-2 text-xs font-medium text-${action.color}-600`}>
                            {action.count} {action.title.includes('Patients') ? 'patients' : 
                              action.title.includes('Schedule') ? 'appointments' :
                              action.title.includes('Consultations') ? 'waiting' :
                              action.title.includes('Reports') ? 'completed' :
                              action.title.includes('Colleagues') ? 'colleagues' : ''}
                          </div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>

        {/* Recent Visits - Mobile Optimized */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex flex-col xs:flex-row xs:justify-between xs:items-center gap-2">
              <CardTitle className="text-lg font-semibold flex items-center gap-2">
                <ListOrdered className="w-5 h-5 text-blue-600" />
                Recent Patient Visits
              </CardTitle>
              <Button
                variant="outline"
                size="sm"
                onClick={loadVisits}
                disabled={visitsLoading}
                className="flex items-center gap-2 w-full xs:w-auto"
              >
                <Eye className="w-4 h-4" />
                <span className="hidden xs:inline">Refresh</span>
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              {/* Mobile Table View */}
              <div className="block lg:hidden">
                {visitsLoading ? (
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                    <p className="text-gray-600 mt-2 text-sm">Loading visits...</p>
                  </div>
                ) : visits.length === 0 ? (
                  <div className="text-center py-8">
                    <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                    <p className="text-gray-600">No visits found</p>
                  </div>
                ) : (
                  <div className="space-y-3 p-4">
                    {visits.slice(0, 5).map((visit) => (
                      <Card key={visit.id} className="p-4">
                        <div className="space-y-3">
                          <div className="flex justify-between items-start">
                            <div>
                              <h4 className="font-semibold text-gray-900">
                                {visit.patient?.user?.firstName} {visit.patient?.user?.lastName}
                              </h4>
                              <p className="text-xs text-gray-600 mt-1">
                                ID: {visit.patient?.nationalId}
                              </p>
                            </div>
                            <div className="flex flex-col items-end gap-1">
                              {getStatusBadge(visit.status)}
                              {getTriageBadge(visit.triageLevel)}
                            </div>
                          </div>
                          
                          <div className="grid grid-cols-2 gap-2 text-sm">
                            <div>
                              <p className="text-xs text-gray-500">Scheduled</p>
                              <p className="text-xs font-medium">
                                {visit.scheduledAt ? formatTime(visit.scheduledAt) : 'Not scheduled'}
                              </p>
                            </div>
                            <div>
                              <p className="text-xs text-gray-500">Doctor</p>
                              <p className="text-xs font-medium truncate">
                                {visit.doctor ? 
                                  `Dr. ${visit.doctor.user?.firstName}` : 
                                  'Not assigned'}
                              </p>
                            </div>
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                )}
              </div>

              {/* Desktop Table View */}
              <div className="hidden lg:block">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-gray-50">
                      <TableHead className="font-semibold text-xs">Patient</TableHead>
                      <TableHead className="font-semibold text-xs">ID</TableHead>
                      <TableHead className="font-semibold text-xs">Status</TableHead>
                      <TableHead className="font-semibold text-xs">Triage</TableHead>
                      <TableHead className="font-semibold text-xs">Scheduled</TableHead>
                      <TableHead className="font-semibold text-xs">Doctor</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {visitsLoading ? (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center py-8">
                          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                          <p className="text-gray-600 mt-2 text-sm">Loading visits...</p>
                        </TableCell>
                      </TableRow>
                    ) : visits.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center py-8">
                          <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                          <p className="text-gray-600">No visits found</p>
                        </TableCell>
                      </TableRow>
                    ) : (
                      visits.slice(0, 10).map((visit) => (
                        <TableRow key={visit.id} className="hover:bg-gray-50">
                          <TableCell className="font-medium text-sm">
                            {visit.patient?.user?.firstName} {visit.patient?.user?.lastName}
                          </TableCell>
                          <TableCell className="text-sm text-gray-600">
                            {visit.patient?.nationalId}
                          </TableCell>
                          <TableCell>{getStatusBadge(visit.status)}</TableCell>
                          <TableCell>{getTriageBadge(visit.triageLevel)}</TableCell>
                          <TableCell className="text-sm">
                            {visit.scheduledAt ? formatDate(visit.scheduledAt) : "Not scheduled"}
                          </TableCell>
                          <TableCell className="text-sm text-gray-600">
                            {visit.doctor
                              ? `Dr. ${visit.doctor.user?.firstName} ${visit.doctor.user?.lastName}`
                              : "Not assigned"}
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </div>
            
            {visits.length > 5 && (
              <div className="p-4 border-t">
                <p className="text-sm text-gray-600 text-center">
                  Showing {Math.min(visits.length, 5)} of {visits.length} visits
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}