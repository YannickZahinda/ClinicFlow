import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { Button } from "../components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../components/ui/dialog";
import { Input } from "../components/ui/input";
import {
  UserPlus,
  Users,
  Search,
  Eye,
  Download,
  Filter,
  Phone,
  Calendar,
  IdCard,
  Mail,
  Heart,
  Clock,
  ArrowLeft,
} from "lucide-react";
import { patientsApi } from "../api";
import type { Patient } from "../api";
import { useToast } from "../hooks/use-toast";
import RegisterPage from "../features/auth/pages/RegisterPage";
import { useNavigate } from "react-router-dom";

export default function ManagePatientsPage() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(false);
  const [isRegisterDialogOpen, setIsRegisterDialogOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    loadPatients();
  }, []);

  const loadPatients = async () => {
    try {
      setLoading(true);
      console.log("📤 [MANAGE_PATIENTS] Fetching patients...");
      const data = await patientsApi.getAll();
      console.log("✅ [MANAGE_PATIENTS] Patients loaded:", data);
      setPatients(data);
    } catch (error: any) {
      console.error("❌ [MANAGE_PATIENTS] Failed to load patients:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to load patients",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handlePatientRegistered = () => {
    setIsRegisterDialogOpen(false);
    loadPatients(); // Refresh the list
    toast({
      title: "Success",
      description: "Patient registered successfully",
    });
  };

  const filteredPatients = patients.filter(
    (patient) =>
      patient.user?.firstName
        ?.toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      patient.user?.lastName
        ?.toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      patient.nationalId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      patient.user?.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const getInitials = (firstName: string, lastName: string) => {
    return `${firstName?.charAt(0) || ""}${
      lastName?.charAt(0) || ""
    }`.toUpperCase();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50/30 p-4">
      {/* Header */}
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate("/dashboard")}
            className="p-2 hover:bg-slate-200 rounded-lg"
          >
            <ArrowLeft className="w-5 h-5 text-slate-600" />
          </Button>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-800">
              Manage Patients
            </h1>
            <p className="text-slate-600 text-sm sm:text-base mt-1">
              Register new patients and manage existing records
            </p>
          </div>
        </div>

        {/* Stats Card */}
        <Card className="bg-white border-0 shadow-sm rounded-2xl mb-6">
          <CardContent className="p-4 sm:p-6">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="p-3 bg-blue-50 rounded-xl inline-flex mb-2">
                  <Users className="w-6 h-6 text-blue-600" />
                </div>
                <p className="text-2xl font-bold text-slate-800">
                  {patients.length}
                </p>
                <p className="text-xs text-slate-600 font-medium">
                  Total Patients
                </p>
              </div>
              <div className="text-center">
                <div className="p-3 bg-emerald-50 rounded-xl inline-flex mb-2">
                  <Heart className="w-6 h-6 text-emerald-600" />
                </div>
                <p className="text-2xl font-bold text-slate-800">
                  {
                    patients.filter(
                      (p) => new Date(p.dateOfBirth) <= new Date()
                    ).length
                  }
                </p>
                <p className="text-xs text-slate-600 font-medium">Active</p>
              </div>
              <div className="text-center">
                <div className="p-3 bg-amber-50 rounded-xl inline-flex mb-2">
                  <Calendar className="w-6 h-6 text-amber-600" />
                </div>
                <p className="text-2xl font-bold text-slate-800">
                  {
                    patients.filter(
                      (p) =>
                        new Date(p.createdAt).toDateString() ===
                        new Date().toDateString()
                    ).length
                  }
                </p>
                <p className="text-xs text-slate-600 font-medium">Today</p>
              </div>
              <div className="text-center">
                <div className="p-3 bg-purple-50 rounded-xl inline-flex mb-2">
                  <Clock className="w-6 h-6 text-purple-600" />
                </div>
                <p className="text-2xl font-bold text-slate-800">
                  {patients.filter((p) => !p.user?.phone).length}
                </p>
                <p className="text-xs text-slate-600 font-medium">
                  Missing Info
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Actions Card */}
        <Card className="bg-white border-0 shadow-sm rounded-2xl mb-6">
          <CardHeader className="pb-4 border-b border-slate-100">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <CardTitle className="text-lg sm:text-xl font-semibold text-slate-800">
                Patient Management
              </CardTitle>

              <Dialog
                open={isRegisterDialogOpen}
                onOpenChange={setIsRegisterDialogOpen}
              >
                <DialogTrigger asChild>
                  <Button className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white w-full sm:w-auto">
                    <UserPlus className="w-4 h-4" />
                    Register New Patient
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl">
                  <DialogHeader>
                    <DialogTitle className="text-slate-800">
                      Register New Patient
                    </DialogTitle>
                    <DialogDescription className="text-slate-600">
                      Fill in the patient's personal and medical information
                    </DialogDescription>
                  </DialogHeader>
                  <RegisterPage
                    onSuccess={handlePatientRegistered}
                    embedded={true}
                  />
                </DialogContent>
              </Dialog>
            </div>
          </CardHeader>
          <CardContent className="p-4 sm:p-6">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
                <Input
                  placeholder="Search patients by name, ID, or email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 rounded-lg border-slate-300 focus:border-blue-500"
                />
              </div>
              <Button
                variant="outline"
                className="flex items-center gap-2 border-slate-300 text-slate-700"
              >
                <Filter className="w-4 h-4" />
                <span className="hidden sm:inline">Filter</span>
              </Button>
              <Button
                variant="outline"
                className="flex items-center gap-2 border-slate-300 text-slate-700"
              >
                <Download className="w-4 h-4" />
                <span className="hidden sm:inline">Export</span>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Patients List */}
        <Card className="bg-white border-0 shadow-sm rounded-2xl">
          <CardHeader className="pb-4 border-b border-slate-100">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <CardTitle className="text-lg font-semibold text-slate-800">
                Patients ({filteredPatients.length})
              </CardTitle>
              <Button
                variant="outline"
                size="sm"
                onClick={loadPatients}
                disabled={loading}
                className="flex items-center gap-2 border-slate-300 text-slate-700 w-full sm:w-auto"
              >
                <Eye className="w-4 h-4" />
                {loading ? "Refreshing..." : "Refresh"}
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {loading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                <p className="text-slate-600 mt-2">Loading patients...</p>
              </div>
            ) : filteredPatients.length === 0 ? (
              <div className="text-center py-12">
                <Users className="w-16 h-16 text-slate-400 mx-auto mb-4" />
                <p className="text-slate-600 text-lg mb-2 font-medium">
                  {searchTerm
                    ? "No patients match your search"
                    : "No patients found"}
                </p>
                <p className="text-slate-500 text-sm mb-6">
                  {searchTerm
                    ? "Try adjusting your search terms"
                    : "Get started by registering a new patient"}
                </p>
                <Button
                  onClick={() => setIsRegisterDialogOpen(true)}
                  className="bg-blue-600 hover:bg-blue-700 text-white"
                >
                  <UserPlus className="w-4 h-4 mr-2" />
                  Register First Patient
                </Button>
              </div>
            ) : (
              <div className="space-y-4 p-4">
                {/* Mobile Card View */}
                <div className="sm:hidden space-y-3">
                  {filteredPatients.map((patient) => (
                    <Card
                      key={patient.id}
                      className="p-4 border-0 shadow-sm rounded-xl bg-slate-50/50"
                    >
                      <div className="flex items-start gap-3 mb-3">
                        <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white font-semibold text-sm">
                          {getInitials(
                            patient.user?.firstName || "",
                            patient.user?.lastName || ""
                          )}
                        </div>
                        <div className="flex-1">
                          <h3 className="font-semibold text-slate-800 text-base">
                            {patient.user?.firstName} {patient.user?.lastName}
                          </h3>
                          <div className="flex items-center gap-1 text-sm text-slate-600 mt-1">
                            <IdCard className="w-3 h-3" />
                            <span>{patient.nationalId}</span>
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-2 text-sm">
                        <div className="flex items-center gap-2 text-slate-600">
                          <Mail className="w-3 h-3" />
                          <span className="truncate">
                            {patient.user?.email}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-slate-600">
                          <Phone className="w-3 h-3" />
                          <span>{patient.user?.phone || "No phone"}</span>
                        </div>
                        <div className="flex items-center gap-2 text-slate-600">
                          <Heart className="w-3 h-3" />
                          <span className="capitalize">{patient.gender}</span>
                          <span className="text-slate-400">•</span>
                          <span>DOB: {formatDate(patient.dateOfBirth)}</span>
                        </div>
                        <div className="flex items-center gap-2 text-slate-600">
                          <Calendar className="w-3 h-3" />
                          <span>
                            Registered: {formatDate(patient.createdAt)}
                          </span>
                        </div>
                      </div>

                      <div className="flex gap-2 mt-4">
                        <Button
                          variant="outline"
                          size="sm"
                          className="flex-1 border-slate-300 text-slate-700"
                        >
                          View
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="flex-1 border-blue-300 text-blue-700"
                        >
                          Edit
                        </Button>
                      </div>
                    </Card>
                  ))}
                </div>

                {/* Desktop Table View */}
                <div className="hidden sm:block overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50/80">
                        <th className="text-left py-4 px-4 text-sm font-semibold text-slate-700">
                          Patient Info
                        </th>
                        <th className="text-left py-4 px-4 text-sm font-semibold text-slate-700">
                          Contact
                        </th>
                        <th className="text-left py-4 px-4 text-sm font-semibold text-slate-700">
                          Medical Info
                        </th>
                        <th className="text-left py-4 px-4 text-sm font-semibold text-slate-700">
                          Registration
                        </th>
                        <th className="text-left py-4 px-4 text-sm font-semibold text-slate-700">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredPatients.map((patient) => (
                        <tr
                          key={patient.id}
                          className="border-b border-slate-100 hover:bg-blue-50/30 transition-colors"
                        >
                          <td className="py-4 px-4">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white font-semibold text-sm">
                                {getInitials(
                                  patient.user?.firstName || "",
                                  patient.user?.lastName || ""
                                )}
                              </div>
                              <div>
                                <p className="font-semibold text-slate-800">
                                  {patient.user?.firstName}{" "}
                                  {patient.user?.lastName}
                                </p>
                                <div className="flex items-center gap-1 text-sm text-slate-500 mt-1">
                                  <IdCard className="w-3 h-3" />
                                  <span>{patient.nationalId}</span>
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="py-4 px-4">
                            <div className="space-y-1">
                              <div className="flex items-center gap-2 text-slate-700">
                                <Mail className="w-3 h-3" />
                                <span className="text-sm">
                                  {patient.user?.email}
                                </span>
                              </div>
                              <div className="flex items-center gap-2 text-slate-600">
                                <Phone className="w-3 h-3" />
                                <span className="text-sm">
                                  {patient.user?.phone || "No phone"}
                                </span>
                              </div>
                            </div>
                          </td>
                          <td className="py-4 px-4">
                            <div className="space-y-1">
                              <p className="text-slate-700 capitalize text-sm font-medium">
                                {patient.gender}
                              </p>
                              <p className="text-slate-600 text-sm">
                                DOB: {formatDate(patient.dateOfBirth)}
                              </p>
                              <p className="text-slate-600 text-sm">
                                Emergency: {patient.emergencyContact}
                              </p>
                            </div>
                          </td>
                          <td className="py-4 px-4">
                            <div className="flex items-center gap-2 text-slate-600">
                              <Calendar className="w-3 h-3" />
                              <span className="text-sm">
                                {formatDate(patient.createdAt)}
                              </span>
                            </div>
                          </td>
                          <td className="py-4 px-4">
                            <div className="flex gap-2">
                              <Button
                                variant="outline"
                                size="sm"
                                className="border-slate-300 text-slate-700"
                              >
                                View
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                className="border-blue-300 text-blue-700"
                              >
                                Edit
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
