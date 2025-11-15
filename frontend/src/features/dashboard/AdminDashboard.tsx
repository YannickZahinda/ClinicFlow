import { useState, useEffect } from "react";
import { Button } from "../../components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../components/ui/table";
import { Badge } from "../../components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../../components/ui/dialog";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "../../components/ui/tabs";
import { patientsApi, doctorsApi, visitsApi, queueApi } from "../../api";
import type { Patient, Doctor, Visit, QueueItem } from "../../api";

import {
  Users,
  Activity,
  TrendingUp,
  Stethoscope,
  Eye,
  Calendar,
  ListOrdered,
  Phone,
  Mail,
} from "lucide-react";
import { useToast } from "../../hooks/use-toast";

export default function AdminDashboard() {
  const { toast } = useToast();
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [visits, setVisits] = useState<Visit[]>([]);
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [loading, setLoading] = useState({
    doctors: false,
    patients: false,
    visits: false,
    queue: false,
  });
  const [isDoctorsDialogOpen, setIsDoctorsDialogOpen] = useState(false);
  const [isVisitsDialogOpen, setIsVisitsDialogOpen] = useState(false);
  const [isQueueDialogOpen, setIsQueueDialogOpen] = useState(false);

  useEffect(() => {
    loadDoctors();
    loadPatients();
    loadVisits();
  }, []);

  useEffect(() => {
    if (isQueueDialogOpen) {
      loadQueue();
    }
  }, [isQueueDialogOpen]);

  const loadDoctors = async () => {
    try {
      setLoading((prev) => ({ ...prev, doctors: true }));
      const data = await doctorsApi.getAll();
      setDoctors(data);
    } catch (error: any) {
      console.error("❌ [ADMIN] Failed to load doctors:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to load doctors",
        variant: "destructive",
      });
    } finally {
      setLoading((prev) => ({ ...prev, doctors: false }));
    }
  };

  const loadPatients = async () => {
    try {
      setLoading((prev) => ({ ...prev, patients: true }));
      const data = await patientsApi.getAll();
      setPatients(data);
    } catch (error: any) {
      console.error("❌ [ADMIN] Failed to load patients:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to load patients",
        variant: "destructive",
      });
    } finally {
      setLoading((prev) => ({ ...prev, patients: false }));
    }
  };

  const loadVisits = async () => {
    try {
      setLoading((prev) => ({ ...prev, visits: true }));
      const data = await visitsApi.getAll();
      setVisits(data);
    } catch (error: any) {
      console.error("❌ [ADMIN] Failed to load visits:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to load visits",
        variant: "destructive",
      });
    } finally {
      setLoading((prev) => ({ ...prev, visits: false }));
    }
  };

  const loadQueue = async () => {
    try {
      setLoading((prev) => ({ ...prev, queue: true }));
      const data = await queueApi.getAll();
      setQueue(data);
    } catch (error: any) {
      console.error("❌ [ADMIN] Failed to load queue:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to load queue",
        variant: "destructive",
      });
    } finally {
      setLoading((prev) => ({ ...prev, queue: false }));
    }
  };

  const todaysVisits = visits.filter((visit) => {
    const today = new Date().toDateString();
    const visitDate = new Date(
      visit.scheduledAt || visit.createdAt
    ).toDateString();
    return today === visitDate;
  });

  // const waitingVisits = visits.filter((visit) => visit.status === "waiting");
  // const activeDoctors = doctors.filter((doctor) => doctor.isAvailable);

  const getSpecialtyBadge = (specialty: string) => {
    const specialtyColors: Record<string, string> = {
      cardiology: "bg-red-50 text-red-700 border-red-200",
      neurology: "bg-purple-50 text-purple-700 border-purple-200",
      pediatrics: "bg-blue-50 text-blue-700 border-blue-200",
      orthopedics: "bg-orange-50 text-orange-700 border-orange-200",
      general: "bg-gray-50 text-gray-700 border-gray-200",
      surgery: "bg-amber-50 text-amber-700 border-amber-200",
      dermatology: "bg-emerald-50 text-emerald-700 border-emerald-200",
    };
    return (
      specialtyColors[specialty.toLowerCase()] ||
      "bg-gray-50 text-gray-700 border-gray-200"
    );
  };

  const getGenderBadge = (gender: string) => {
    return gender === "male"
      ? "bg-blue-50 text-blue-700 border-blue-200"
      : "bg-pink-50 text-pink-700 border-pink-200";
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "waiting":
        return "bg-amber-50 text-amber-800 border-amber-200";
      case "in_consultation":
        return "bg-blue-50 text-blue-800 border-blue-200";
      case "completed":
        return "bg-emerald-50 text-emerald-800 border-emerald-200";
      case "missed":
        return "bg-red-50 text-red-800 border-red-200";
      default:
        return "bg-gray-50 text-gray-800 border-gray-200";
    }
  };

  const getTriageColor = (triage: string) => {
    switch (triage) {
      case "critical":
        return "bg-red-50 text-red-800 border-red-200";
      case "urgent":
        return "bg-orange-50 text-orange-800 border-orange-200";
      case "normal":
        return "bg-emerald-50 text-emerald-800 border-emerald-200";
      default:
        return "bg-gray-50 text-gray-800 border-gray-200";
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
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
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50/30">
      {/* Header - Sticky */}
      <div className="sticky top-0 z-10 bg-white/80 backdrop-blur-lg border-b border-slate-200">
        <div className="px-4 py-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold text-slate-800 tracking-tight">
                Admin Dashboard
              </h1>
              <p className="text-sm text-slate-600 mt-1">
                Manage doctors, patients, and system operations
              </p>
            </div>

           
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-4 space-y-6">
        {/* Stats Grid - Mobile Optimized */}
        <div className="grid grid-cols-2 gap-3">
          <Card className="bg-white border-0 shadow-sm rounded-2xl">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-50 rounded-xl">
                  <Stethoscope className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-xs text-slate-600 font-medium">
                    Total Doctors
                  </p>
                  <p className="text-xl font-bold text-slate-800">
                    {doctors.length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white border-0 shadow-sm rounded-2xl">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-purple-50 rounded-xl">
                  <Users className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <p className="text-xs text-slate-600 font-medium">
                    Total Patients
                  </p>
                  <p className="text-xl font-bold text-slate-800">
                    {patients.length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white border-0 shadow-sm rounded-2xl">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-emerald-50 rounded-xl">
                  <Activity className="w-5 h-5 text-emerald-600" />
                </div>
                <div>
                  <p className="text-xs text-slate-600 font-medium">
                    Today's Visits
                  </p>
                  <p className="text-xl font-bold text-slate-800">
                    {todaysVisits.length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white border-0 shadow-sm rounded-2xl">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-amber-50 rounded-xl">
                  <TrendingUp className="w-5 h-5 text-amber-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card className="bg-white border-0 shadow-sm rounded-2xl">
          <CardHeader className="pb-4 border-b border-slate-100">
            <CardTitle className="text-lg font-semibold text-slate-800">
              Quick Overview
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Dialog
                open={isDoctorsDialogOpen}
                onOpenChange={setIsDoctorsDialogOpen}
              >
                <DialogTrigger asChild>
                  <Card className="p-4 cursor-pointer hover:shadow-md transition-all duration-200 bg-gradient-to-r from-blue-50 to-blue-100/50 border-0 rounded-xl">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-blue-100 rounded-lg">
                        <Stethoscope className="w-5 h-5 text-blue-600" />
                      </div>
                      <div>
                        <CardTitle className="text-base font-semibold text-slate-800">
                          All Doctors
                        </CardTitle>
                        <p className="text-xs text-slate-600 mt-1">
                          View and manage all doctors
                        </p>
                      </div>
                    </div>
                  </Card>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[900px] max-h-[80vh] overflow-y-auto rounded-2xl">
                  <DialogHeader>
                    <DialogTitle className="text-slate-800 flex items-center gap-2">
                      <Stethoscope className="w-5 h-5 text-blue-600" />
                      All Doctors ({doctors.length})
                    </DialogTitle>
                    <DialogDescription className="text-slate-600">
                      View and manage all registered doctors
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    {loading.doctors ? (
                      <div className="text-center py-8">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                        <p className="text-slate-600 mt-2">
                          Loading doctors...
                        </p>
                      </div>
                    ) : doctors.length === 0 ? (
                      <div className="text-center py-8">
                        <Stethoscope className="w-16 h-16 text-slate-400 mx-auto mb-4" />
                        <p className="text-slate-600">No doctors found</p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {doctors.map((doctor) => (
                          <Card
                            key={doctor.id}
                            className="p-4 border-slate-200 rounded-xl"
                          >
                            <div className="flex items-start justify-between">
                              <div className="flex items-start gap-4">
                                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white font-semibold text-sm">
                                  {doctor.user?.firstName?.charAt(0)}
                                  {doctor.user?.lastName?.charAt(0)}
                                </div>
                                <div>
                                  <h4 className="font-semibold text-slate-800 text-lg">
                                    Dr. {doctor.user?.firstName}{" "}
                                    {doctor.user?.lastName}
                                  </h4>
                                  <div className="flex flex-wrap items-center gap-2 mt-2">
                                    <Badge
                                      variant="outline"
                                      className={getSpecialtyBadge(
                                        doctor.specialty
                                      )}
                                    >
                                      {doctor.specialty}
                                    </Badge>
                                    <div className="flex items-center gap-1 text-sm text-slate-600">
                                      <Mail className="w-3 h-3" />
                                      <span>{doctor.user?.email}</span>
                                    </div>
                                    <div className="flex items-center gap-1 text-sm text-slate-600">
                                      <Phone className="w-3 h-3" />
                                      <span>
                                        {doctor.user?.phone || "No phone"}
                                      </span>
                                    </div>
                                  </div>
                                  <div className="flex flex-wrap gap-4 mt-2 text-sm text-slate-600">
                                    <span>
                                      <strong>Experience:</strong>{" "}
                                      {doctor.yearsOfExperience} years
                                    </span>
                                    <span>
                                      <strong>Consultation:</strong>{" "}
                                      {doctor.avgConsultationTime} min
                                    </span>
                                    <span className="flex items-center gap-1 text-emerald-600">
                                      <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                                      Available
                                    </span>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </Card>
                        ))}
                      </div>
                    )}
                  </div>
                </DialogContent>
              </Dialog>

              <Dialog
                open={isVisitsDialogOpen}
                onOpenChange={setIsVisitsDialogOpen}
              >
                <DialogTrigger asChild>
                  <Card className="p-4 cursor-pointer hover:shadow-md transition-all duration-200 bg-gradient-to-r from-purple-50 to-purple-100/50 border-0 rounded-xl">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-purple-100 rounded-lg">
                        <Calendar className="w-5 h-5 text-purple-600" />
                      </div>
                      <div>
                        <CardTitle className="text-base font-semibold text-slate-800">
                          All Visits
                        </CardTitle>
                        <p className="text-xs text-slate-600 mt-1">
                          View all patient visits
                        </p>
                      </div>
                    </div>
                  </Card>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[900px] max-h-[80vh] overflow-y-auto rounded-2xl">
                  <DialogHeader>
                    <DialogTitle className="text-slate-800 flex items-center gap-2">
                      <Calendar className="w-5 h-5 text-purple-600" />
                      All Visits ({visits.length})
                    </DialogTitle>
                    <DialogDescription className="text-slate-600">
                      View and monitor all patient visits
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    {loading.visits ? (
                      <div className="text-center py-8">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600 mx-auto"></div>
                        <p className="text-slate-600 mt-2">Loading visits...</p>
                      </div>
                    ) : visits.length === 0 ? (
                      <div className="text-center py-8">
                        <Calendar className="w-16 h-16 text-slate-400 mx-auto mb-4" />
                        <p className="text-slate-600">No visits found</p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {visits.map((visit) => (
                          <Card
                            key={visit.id}
                            className="p-4 border-slate-200 rounded-xl"
                          >
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div>
                                <h4 className="font-semibold text-slate-800 mb-2">
                                  Patient Information
                                </h4>
                                <p className="text-sm text-slate-600">
                                  <strong>Name:</strong>{" "}
                                  {visit.patient?.user?.firstName}{" "}
                                  {visit.patient?.user?.lastName}
                                </p>
                                <p className="text-sm text-slate-600">
                                  <strong>National ID:</strong>{" "}
                                  {visit.patient?.nationalId}
                                </p>
                                <p className="text-sm text-slate-600">
                                  <strong>Gender:</strong>{" "}
                                  {visit.patient?.gender}
                                </p>
                              </div>
                              <div>
                                <h4 className="font-semibold text-slate-800 mb-2">
                                  Visit Details
                                </h4>
                                <p className="text-sm text-slate-600">
                                  <strong>Doctor:</strong> Dr.{" "}
                                  {visit.doctor?.user?.firstName}{" "}
                                  {visit.doctor?.user?.lastName}
                                </p>
                                <p className="text-sm text-slate-600">
                                  <strong>Specialty:</strong>{" "}
                                  {visit.doctor?.specialty}
                                </p>
                                <div className="flex items-center gap-2 mt-1">
                                  <strong className="text-sm text-slate-600">
                                    Status:
                                  </strong>
                                  <span
                                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusColor(
                                      visit.status
                                    )}`}
                                  >
                                    {visit.status.replace("_", " ")}
                                  </span>
                                </div>
                                <div className="flex items-center gap-2 mt-1">
                                  <strong className="text-sm text-slate-600">
                                    Triage:
                                  </strong>
                                  <span
                                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getTriageColor(
                                      visit.triageLevel
                                    )}`}
                                  >
                                    {visit.triageLevel}
                                  </span>
                                </div>
                                <p className="text-sm text-slate-600 mt-1">
                                  <strong>Scheduled:</strong>{" "}
                                  {visit.scheduledAt
                                    ? formatDate(visit.scheduledAt)
                                    : "Not scheduled"}
                                </p>
                              </div>
                            </div>
                          </Card>
                        ))}
                      </div>
                    )}
                  </div>
                </DialogContent>
              </Dialog>

              <Dialog
                open={isQueueDialogOpen}
                onOpenChange={setIsQueueDialogOpen}
              >
                <DialogTrigger asChild>
                  <Card className="p-4 cursor-pointer hover:shadow-md transition-all duration-200 bg-gradient-to-r from-amber-50 to-amber-100/50 border-0 rounded-xl">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-amber-100 rounded-lg">
                        <ListOrdered className="w-5 h-5 text-amber-600" />
                      </div>
                      <div>
                        <CardTitle className="text-base font-semibold text-slate-800">
                          Patient Queue
                        </CardTitle>
                        <p className="text-xs text-slate-600 mt-1">
                          Monitor patient queue status
                        </p>
                      </div>
                    </div>
                  </Card>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-y-auto rounded-2xl">
                  <DialogHeader>
                    <DialogTitle className="flex items-center gap-2 text-slate-800">
                      <ListOrdered className="w-5 h-5 text-amber-600" />
                      Patient Queue ({queue.length})
                    </DialogTitle>
                    <DialogDescription className="text-slate-600">
                      Monitor and manage patient consultation queue
                    </DialogDescription>
                  </DialogHeader>

                  <div className="space-y-3">
                    {loading.queue ? (
                      <div className="text-center py-8">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-amber-600 mx-auto"></div>
                        <p className="text-slate-600 mt-2">Loading queue...</p>
                      </div>
                    ) : queue.length === 0 ? (
                      <div className="text-center py-8">
                        <ListOrdered className="w-16 h-16 text-slate-400 mx-auto mb-4" />
                        <p className="text-slate-600">No patients in queue</p>
                        <p className="text-sm text-slate-500 mt-1">
                          Patients will appear here when visits are created
                        </p>
                      </div>
                    ) : (
                      queue.map((item) => (
                        <Card
                          key={item.id}
                          className="p-4 border-0 shadow-sm rounded-xl border-l-4"
                          style={{
                            borderLeftColor:
                              item.triageLevel === "critical"
                                ? "#EF4444"
                                : item.triageLevel === "urgent"
                                ? "#F97316"
                                : "#10B981",
                          }}
                        >
                          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                            <div className="flex items-start gap-3 flex-1">
                              <div
                                className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm ${
                                  item.position === 1
                                    ? "bg-emerald-500 text-white"
                                    : item.position <= 3
                                    ? "bg-blue-500 text-white"
                                    : item.position <= 5
                                    ? "bg-amber-500 text-white"
                                    : "bg-gray-500 text-white"
                                }`}
                              >
                                #{item.position}
                              </div>
                              <div className="flex-1">
                                <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-2">
                                  <h4 className="font-semibold text-slate-800 text-base">
                                    {item.visit.patient.user.firstName}{" "}
                                    {item.visit.patient.user.lastName}
                                  </h4>
                                  <Badge
                                    variant="outline"
                                    className={getTriageColor(item.triageLevel)}
                                  >
                                    {item.triageLevel.toUpperCase()}
                                  </Badge>
                                </div>
                                <div className="grid grid-cols-1 gap-2 text-sm">
                                  <div className="space-y-1">
                                    <p className="text-slate-600">
                                      <strong>National ID:</strong>{" "}
                                      {item.visit.patient.nationalId}
                                    </p>
                                    <p className="text-slate-600">
                                      <strong>Doctor:</strong> Dr.{" "}
                                      {item.visit.doctor.user.firstName}{" "}
                                      {item.visit.doctor.user.lastName}
                                    </p>
                                  </div>
                                  <div className="space-y-1">
                                    <p className="text-slate-600">
                                      <strong>Wait Time:</strong>{" "}
                                      {formatTime(item.estimatedWaitingTime)}
                                    </p>
                                    <p className="text-slate-600">
                                      <strong>Scheduled:</strong>{" "}
                                      {item.visit.scheduledAt
                                        ? formatTime(item.visit.scheduledAt)
                                        : "Not scheduled"}
                                    </p>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </Card>
                      ))
                    )}
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </CardContent>
        </Card>

        {/* Data Tables */}
        <Tabs defaultValue="doctors" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2 bg-slate-100 p-1 rounded-xl">
            <TabsTrigger
              value="doctors"
              className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm"
            >
              <Stethoscope className="w-4 h-4 mr-2" />
              Doctors ({doctors.length})
            </TabsTrigger>
            <TabsTrigger
              value="patients"
              className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm"
            >
              <Users className="w-4 h-4 mr-2" />
              Patients ({patients.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="doctors" className="space-y-4">
            <Card className="bg-white border-0 shadow-sm rounded-2xl">
              <CardHeader className="pb-4 border-b border-slate-100">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <CardTitle className="text-lg font-semibold text-slate-800">
                    Registered Doctors
                  </CardTitle>
                  <Button
                    size="sm"
                    className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white"
                    onClick={loadDoctors}
                    disabled={loading.doctors}
                  >
                    <Eye className="w-4 h-4 mr-2" />
                    {loading.doctors ? "Refreshing..." : "Refresh"}
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                {loading.doctors ? (
                  <div className="text-center py-12">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                    <p className="text-slate-600 mt-2">Loading doctors...</p>
                  </div>
                ) : doctors.length === 0 ? (
                  <div className="text-center py-12">
                    <Stethoscope className="w-16 h-16 text-slate-400 mx-auto mb-4" />
                    <p className="text-slate-600">No doctors registered yet</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-slate-50/80 hover:bg-slate-50/80">
                          <TableHead className="font-semibold text-slate-700">
                            Doctor Name
                          </TableHead>
                          <TableHead className="font-semibold text-slate-700 hidden sm:table-cell">
                            Email
                          </TableHead>
                          <TableHead className="font-semibold text-slate-700">
                            Specialty
                          </TableHead>
                          <TableHead className="font-semibold text-slate-700 hidden lg:table-cell">
                            Experience
                          </TableHead>
                          <TableHead className="font-semibold text-slate-700 hidden xl:table-cell">
                            Status
                          </TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {doctors.map((doctor) => (
                          <TableRow
                            key={doctor.id}
                            className="hover:bg-blue-50/30 border-slate-100"
                          >
                            <TableCell className="font-medium text-slate-800">
                              Dr. {doctor.user?.firstName}{" "}
                              {doctor.user?.lastName}
                            </TableCell>
                            <TableCell className="hidden sm:table-cell text-sm text-slate-600">
                              {doctor.user?.email}
                            </TableCell>
                            <TableCell>
                              <Badge
                                variant="outline"
                                className={getSpecialtyBadge(doctor.specialty)}
                              >
                                {doctor.specialty}
                              </Badge>
                            </TableCell>
                            <TableCell className="hidden lg:table-cell text-sm text-slate-600">
                              {doctor.yearsOfExperience} years
                            </TableCell>
                            <TableCell className="hidden xl:table-cell">
                              <Badge
                                variant="outline"
                                className="bg-emerald-50 text-emerald-700 border-emerald-200"
                              >
                                Available
                              </Badge>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="patients" className="space-y-4">
            <Card className="bg-white border-0 shadow-sm rounded-2xl">
              <CardHeader className="pb-4 border-b border-slate-100">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <CardTitle className="text-lg font-semibold text-slate-800">
                    Registered Patients
                  </CardTitle>
                  <Button
                    size="sm"
                    variant="outline"
                    className="w-full sm:w-auto border-slate-300 text-slate-700 hover:bg-slate-50"
                    onClick={loadPatients}
                    disabled={loading.patients}
                  >
                    <Eye className="w-4 h-4 mr-2" />
                    {loading.patients ? "Refreshing..." : "Refresh"}
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                {loading.patients ? (
                  <div className="text-center py-12">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600 mx-auto"></div>
                    <p className="text-slate-600 mt-2">Loading patients...</p>
                  </div>
                ) : patients.length === 0 ? (
                  <div className="text-center py-12">
                    <Users className="w-16 h-16 text-slate-400 mx-auto mb-4" />
                    <p className="text-slate-600">No patients registered yet</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-slate-50/80 hover:bg-slate-50/80">
                          <TableHead className="font-semibold text-slate-700">
                            Patient Name
                          </TableHead>
                          <TableHead className="font-semibold text-slate-700 hidden sm:table-cell">
                            Email
                          </TableHead>
                          <TableHead className="font-semibold text-slate-700 hidden md:table-cell">
                            National ID
                          </TableHead>
                          <TableHead className="font-semibold text-slate-700">
                            Gender
                          </TableHead>
                          <TableHead className="font-semibold text-slate-700 hidden lg:table-cell">
                            Date of Birth
                          </TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {patients.map((patient) => (
                          <TableRow
                            key={patient.id}
                            className="hover:bg-purple-50/30 border-slate-100"
                          >
                            <TableCell className="font-medium text-slate-800">
                              {patient.user?.firstName} {patient.user?.lastName}
                            </TableCell>
                            <TableCell className="hidden sm:table-cell text-sm text-slate-600">
                              {patient.user?.email}
                            </TableCell>
                            <TableCell className="hidden md:table-cell text-sm font-mono text-slate-600">
                              {patient.nationalId}
                            </TableCell>
                            <TableCell>
                              <Badge
                                variant="outline"
                                className={getGenderBadge(patient.gender)}
                              >
                                {patient.gender}
                              </Badge>
                            </TableCell>
                            <TableCell className="hidden lg:table-cell text-sm text-slate-600">
                              {new Date(
                                patient.dateOfBirth
                              ).toLocaleDateString()}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
