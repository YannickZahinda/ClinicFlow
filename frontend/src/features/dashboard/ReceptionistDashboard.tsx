import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { Button } from "../../components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "../../components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../components/ui/select";
import { Label } from "../../components/ui/label";
import { Input } from "../../components/ui/input";
import { Badge } from "../../components/ui/badge";
import { 
  UserPlus, 
  Users, 
  Calendar, 
  Activity,
  Clock,
  Eye,
  ListOrdered,
  Play,
  SkipForward,
  CheckCircle2,
  AlertTriangle,
  Clock4,
  Phone,
  CalendarDays,
  Stethoscope,
} from "lucide-react";
import { patientsApi, visitsApi, doctorsApi, queueApi } from "../../api";
import type { Patient, Visit, Doctor } from "../../api";
import type { QueueItem } from "../../api/queue.api";
import { useToast } from "../../hooks/use-toast";

export default function ReceptionistDashboard() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isVisitDialogOpen, setIsVisitDialogOpen] = useState(false);
  const [isVisitsDialogOpen, setIsVisitsDialogOpen] = useState(false);
  const [isQueueDialogOpen, setIsQueueDialogOpen] = useState(false);
  
  const [patients, setPatients] = useState<Patient[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [visits, setVisits] = useState<Visit[]>([]);
  const [queue, setQueue] = useState<QueueItem[]>([]);
  
  const [visitsLoading, setVisitsLoading] = useState(false);
  const [queueLoading, setQueueLoading] = useState(false);
  const [queueActionLoading, setQueueActionLoading] = useState<string | null>(null);
  
  const [visitFormData, setVisitFormData] = useState({
    patientId: "",
    doctorId: "",
    triageLevel: "normal",
    scheduledAt: ""
  });

  // Color scheme
  // const colors = {
  //   primary: "#3B82F6",    // Blue
  //   secondary: "#8B5CF6",  // Purple
  //   success: "#10B981",    // Emerald
  //   warning: "#F59E0B",    // Amber
  //   danger: "#EF4444",     // Red
  //   info: "#06B6D4"        // Cyan
  // };

  // Load visits when component mounts
  useEffect(() => {
    loadVisits();
    loadPatients();
  }, []);

  useEffect(() => {
    if (isVisitDialogOpen) {
      loadPatients();
      loadDoctors();
    }
  }, [isVisitDialogOpen]);

  useEffect(() => {
    if (isQueueDialogOpen) {
      loadQueue();
    }
  }, [isQueueDialogOpen]);

  const loadVisits = async () => {
    try {
      setVisitsLoading(true);
      const data = await visitsApi.getAll();
      setVisits(data);
      console.log("✅ [RECEPTIONIST] Visits loaded:", data);
    } catch (error: any) {
      console.error("❌ [RECEPTIONIST] Failed to load visits:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to load visits",
        variant: "destructive"
      });
    } finally {
      setVisitsLoading(false);
    }
  };

  const loadPatients = async () => {
    try {
      const data = await patientsApi.getAll();
      setPatients(data);
      console.log("✅ [RECEPTIONIST] Patients loaded:", data);
    } catch (error: any) {
      console.error("❌ [RECEPTIONIST] Failed to load patients:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to load patients",
        variant: "destructive"
      });
    }
  };

  const loadDoctors = async () => {
    try {
      const data = await doctorsApi.getAll();
      setDoctors(data);
    } catch (error: any) {
      console.error("❌ [RECEPTIONIST] Failed to load doctors:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to load doctors",
        variant: "destructive"
      });
    }
  };

  const loadQueue = async () => {
    try {
      setQueueLoading(true);
      const data = await queueApi.getAll();
      setQueue(data);
    } catch (error: any) {
      console.error("❌ [RECEPTIONIST] Failed to load queue:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to load queue",
        variant: "destructive"
      });
    } finally {
      setQueueLoading(false);
    }
  };

  const handleCallNext = async () => {
    try {
      setQueueActionLoading('call-next');
      await queueApi.callNext();
      await loadQueue();
      toast({
        title: "Success",
        description: "Next patient called successfully"
      });
    } catch (error: any) {
      console.error("❌ [RECEPTIONIST] Failed to call next patient:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to call next patient",
        variant: "destructive"
      });
    } finally {
      setQueueActionLoading(null);
    }
  };

  const handleSkipPatient = async (queueItemId: string) => {
    try {
      setQueueActionLoading(queueItemId);
      await queueApi.skip(queueItemId);
      await loadQueue();
      toast({
        title: "Success",
        description: "Patient skipped successfully"
      });
    } catch (error: any) {
      console.error("❌ [RECEPTIONIST] Failed to skip patient:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to skip patient",
        variant: "destructive"
      });
    } finally {
      setQueueActionLoading(null);
    }
  };

  const handleCompletePatient = async (queueItemId: string) => {
    try {
      setQueueActionLoading(queueItemId);
      await queueApi.complete(queueItemId);
      await loadQueue();
      toast({
        title: "Success",
        description: "Patient consultation completed"
      });
    } catch (error: any) {
      console.error("❌ [RECEPTIONIST] Failed to complete patient:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to complete patient",
        variant: "destructive"
      });
    } finally {
      setQueueActionLoading(null);
    }
  };

  const handleVisitSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!visitFormData.patientId || !visitFormData.doctorId || !visitFormData.scheduledAt) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields",
        variant: "destructive"
      });
      return;
    }

    try {
      await visitsApi.create(visitFormData.patientId, {
        triageLevel: visitFormData.triageLevel,
        scheduledAt: visitFormData.scheduledAt
      });
      
      toast({
        title: "Success",
        description: "Visit created successfully"
      });
      
      setIsVisitDialogOpen(false);
      setVisitFormData({ 
        patientId: "", 
        doctorId: "", 
        triageLevel: "normal", 
        scheduledAt: "" 
      });
      
      await loadVisits();
    } catch (error: any) {
      console.error("❌ [RECEPTIONIST] Failed to create visit:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to create visit",
        variant: "destructive"
      });
    }
  };

  // Calculate stats from visits
  const todaysVisits = visits.filter(visit => {
    const today = new Date().toDateString();
    const visitDate = new Date(visit.scheduledAt || visit.createdAt).toDateString();
    return today === visitDate;
  });

  const waitingVisits = visits.filter(visit => visit.status === 'waiting');
  const completedVisits = visits.filter(visit => visit.status === 'completed');

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'waiting': return 'bg-amber-50 text-amber-800 border-amber-200';
      case 'in_consultation': return 'bg-blue-50 text-blue-800 border-blue-200';
      case 'completed': return 'bg-emerald-50 text-emerald-800 border-emerald-200';
      case 'missed': return 'bg-red-50 text-red-800 border-red-200';
      default: return 'bg-gray-50 text-gray-800 border-gray-200';
    }
  };

  const getTriageColor = (triage: string) => {
    switch (triage) {
      case 'critical': return 'bg-red-50 text-red-800 border-red-200';
      case 'urgent': return 'bg-orange-50 text-orange-800 border-orange-200';
      case 'normal': return 'bg-emerald-50 text-emerald-800 border-emerald-200';
      default: return 'bg-gray-50 text-gray-800 border-gray-200';
    }
  };

  const getTriageIcon = (triage: string) => {
    switch (triage) {
      case 'critical': return <AlertTriangle className="w-3 h-3" />;
      case 'urgent': return <Clock4 className="w-3 h-3" />;
      case 'normal': return <CheckCircle2 className="w-3 h-3" />;
      default: return <Clock4 className="w-3 h-3" />;
    }
  };

  const getPositionColor = (position: number) => {
    if (position === 1) return 'bg-emerald-500 text-white';
    if (position <= 3) return 'bg-blue-500 text-white';
    if (position <= 5) return 'bg-amber-500 text-white';
    return 'bg-gray-500 text-white';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50/30">
      {/* Header - Sticky */}
      <div className="sticky top-0 z-10 bg-white/80 backdrop-blur-lg border-b border-slate-200">
        <div className="px-4 py-4">
          <div className="flex flex-col gap-3">
            <div 
              className="cursor-pointer hover:opacity-80 transition-opacity"
              onClick={() => navigate('/dashboard')}
            >
              <h1 className="text-2xl font-bold text-slate-800 tracking-tight">
                Receptionist Dashboard
              </h1>
              <p className="text-sm text-slate-600 mt-1">
                Manage patients, visits, and queue operations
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
                  <Users className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-xs text-slate-600 font-medium">Total Patients</p>
                  <p className="text-xl font-bold text-slate-800">{patients.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white border-0 shadow-sm rounded-2xl">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-purple-50 rounded-xl">
                  <CalendarDays className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <p className="text-xs text-slate-600 font-medium">Today's Visits</p>
                  <p className="text-xl font-bold text-slate-800">{todaysVisits.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white border-0 shadow-sm rounded-2xl">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-amber-50 rounded-xl">
                  <Clock className="w-5 h-5 text-amber-600" />
                </div>
                <div>
                  <p className="text-xs text-slate-600 font-medium">Waiting</p>
                  <p className="text-xl font-bold text-slate-800">{waitingVisits.length}</p>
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
                  <p className="text-xs text-slate-600 font-medium">Completed</p>
                  <p className="text-xl font-bold text-slate-800">{completedVisits.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card className="bg-white border-0 shadow-sm rounded-2xl">
          <CardHeader className="pb-4 border-b border-slate-100">
            <div className="flex flex-col gap-3">
              <CardTitle className="text-lg font-semibold text-slate-800">Quick Actions</CardTitle>
              <div className="flex flex-col gap-2">
                <Dialog open={isVisitDialogOpen} onOpenChange={setIsVisitDialogOpen}>
                  <DialogTrigger asChild>
                    <Button 
                      size="sm" 
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white border-0 shadow-sm"
                    >
                      <UserPlus className="w-4 h-4 mr-2" />
                      Add Visit
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[500px] rounded-2xl">
                    <DialogHeader>
                      <DialogTitle className="text-slate-800">Create New Visit</DialogTitle>
                      <DialogDescription className="text-slate-600">
                        Select a patient, doctor and schedule a visit with triage level
                      </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleVisitSubmit} className="space-y-4 mt-4">
                      <div className="space-y-2">
                        <Label htmlFor="patient" className="text-slate-700 font-medium">Patient *</Label>
                        <Select 
                          value={visitFormData.patientId} 
                          onValueChange={(value: string) => setVisitFormData({ ...visitFormData, patientId: value })}
                        >
                          <SelectTrigger id="patient" className="rounded-lg border-slate-300">
                            <SelectValue placeholder="Select a patient" />
                          </SelectTrigger>
                          <SelectContent>
                            {patients.length === 0 ? (
                              <SelectItem value="empty" disabled>No patients available</SelectItem>
                            ) : (
                              patients.map((patient) => (
                                <SelectItem key={patient.id} value={patient.id}>
                                  {patient.user?.firstName} {patient.user?.lastName} - {patient.nationalId}
                                </SelectItem>
                              ))
                            )}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="doctor" className="text-slate-700 font-medium">Doctor *</Label>
                        <Select 
                          value={visitFormData.doctorId} 
                          onValueChange={(value: string) => setVisitFormData({ ...visitFormData, doctorId: value })}
                        >
                          <SelectTrigger id="doctor" className="rounded-lg border-slate-300">
                            <SelectValue placeholder="Select a doctor" />
                          </SelectTrigger>
                          <SelectContent>
                            {doctors.length === 0 ? (
                              <SelectItem value="empty" disabled>No doctors available</SelectItem>
                            ) : (
                              doctors.map((doctor) => (
                                <SelectItem key={doctor.id} value={doctor.id}>
                                  Dr. {doctor.user?.firstName} {doctor.user?.lastName} - {doctor.specialty}
                                </SelectItem>
                              ))
                            )}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="triage" className="text-slate-700 font-medium">Triage Level</Label>
                        <Select 
                          value={visitFormData.triageLevel} 
                          onValueChange={(value: string) => setVisitFormData({ ...visitFormData, triageLevel: value })}
                        >
                          <SelectTrigger id="triage" className="rounded-lg border-slate-300">
                            <SelectValue placeholder="Select triage level" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="normal">Normal</SelectItem>
                            <SelectItem value="urgent">Urgent</SelectItem>
                            <SelectItem value="critical">Critical</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="scheduledAt" className="text-slate-700 font-medium">Scheduled Date & Time *</Label>
                        <Input
                          id="scheduledAt"
                          type="datetime-local"
                          value={visitFormData.scheduledAt}
                          onChange={(e) => setVisitFormData({ ...visitFormData, scheduledAt: e.target.value })}
                          className="rounded-lg border-slate-300"
                          required
                        />
                      </div>

                      <Button 
                        type="submit" 
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-lg py-2.5"
                      >
                        Create Visit
                      </Button>
                    </form>
                  </DialogContent>
                </Dialog>

                <Dialog open={isVisitsDialogOpen} onOpenChange={setIsVisitsDialogOpen}>
                  <DialogTrigger asChild>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="w-full border-slate-300 text-slate-700 hover:bg-slate-50"
                    >
                      <Calendar className="w-4 h-4 mr-2" />
                      View All Visits
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[900px] max-h-[80vh] overflow-y-auto rounded-2xl">
                    <DialogHeader>
                      <DialogTitle className="text-slate-800">All Visits</DialogTitle>
                      <DialogDescription className="text-slate-600">
                        View and manage all patient visits
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      {visitsLoading ? (
                        <div className="text-center py-8">
                          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                          <p className="text-slate-600 mt-2">Loading visits...</p>
                        </div>
                      ) : visits.length === 0 ? (
                        <div className="text-center py-8">
                          <Calendar className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                          <p className="text-slate-600">No visits found</p>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {visits.map((visit) => (
                            <Card key={visit.id} className="p-4 border-slate-200 rounded-xl">
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                  <h4 className="font-semibold text-slate-800 mb-2">Patient Information</h4>
                                  <p className="text-sm text-slate-600">
                                    <strong>Name:</strong> {visit.patient?.user?.firstName} {visit.patient?.user?.lastName}
                                  </p>
                                  <p className="text-sm text-slate-600">
                                    <strong>National ID:</strong> {visit.patient?.nationalId}
                                  </p>
                                  <p className="text-sm text-slate-600">
                                    <strong>Gender:</strong> {visit.patient?.gender}
                                  </p>
                                </div>
                                <div>
                                  <h4 className="font-semibold text-slate-800 mb-2">Visit Details</h4>
                                  <p className="text-sm text-slate-600">
                                    <strong>Doctor:</strong> Dr. {visit.doctor?.user?.firstName} {visit.doctor?.user?.lastName}
                                  </p>
                                  <p className="text-sm text-slate-600">
                                    <strong>Specialty:</strong> {visit.doctor?.specialty}
                                  </p>
                                  <div className="flex items-center gap-2 mt-1">
                                    <strong className="text-sm text-slate-600">Status:</strong>
                                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusColor(visit.status)}`}>
                                      {visit.status.replace('_', ' ')}
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-2 mt-1">
                                    <strong className="text-sm text-slate-600">Triage:</strong>
                                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getTriageColor(visit.triageLevel)}`}>
                                      {getTriageIcon(visit.triageLevel)}
                                      <span className="ml-1">{visit.triageLevel}</span>
                                    </span>
                                  </div>
                                  <p className="text-sm text-slate-600 mt-1">
                                    <strong>Scheduled:</strong> {visit.scheduledAt ? formatDate(visit.scheduledAt) : 'Not scheduled'}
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
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-4">
            <div className="grid grid-cols-1 gap-4">
              <Card 
                className="p-4 cursor-pointer hover:shadow-md transition-all duration-200 bg-gradient-to-r from-blue-50 to-blue-100/50 border-0 rounded-xl"
                onClick={() => navigate('/manage-patients')}
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <Users className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <CardTitle className="text-base font-semibold text-slate-800">Manage Patients</CardTitle>
                    <p className="text-xs text-slate-600 mt-1">
                      Register, view and update patient information
                    </p>
                  </div>
                </div>
              </Card>

              <Card 
                className="p-4 cursor-pointer hover:shadow-md transition-all duration-200 bg-gradient-to-r from-purple-50 to-purple-100/50 border-0 rounded-xl"
                onClick={() => setIsVisitsDialogOpen(true)}
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-purple-100 rounded-lg">
                    <Stethoscope className="w-5 h-5 text-purple-600" />
                  </div>
                  <div>
                    <CardTitle className="text-base font-semibold text-slate-800">Doctors & Visits</CardTitle>
                    <p className="text-xs text-slate-600 mt-1">
                      Check schedules, appointments and doctor details
                    </p>
                  </div>
                </div>
              </Card>

              <Card 
                className="p-4 cursor-pointer hover:shadow-md transition-all duration-200 bg-gradient-to-r from-amber-50 to-amber-100/50 border-0 rounded-xl"
                onClick={() => setIsQueueDialogOpen(true)}
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-amber-100 rounded-lg">
                    <ListOrdered className="w-5 h-5 text-amber-600" />
                  </div>
                  <div>
                    <CardTitle className="text-base font-semibold text-slate-800">Patient Queue</CardTitle>
                    <p className="text-xs text-slate-600 mt-1">
                      Manage patient queue and consultation flow
                    </p>
                  </div>
                </div>
              </Card>
            </div>
          </CardContent>
        </Card>

        {/* Queue Dialog */}
        <Dialog open={isQueueDialogOpen} onOpenChange={setIsQueueDialogOpen}>
          <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-y-auto rounded-2xl">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-slate-800">
                <ListOrdered className="w-5 h-5 text-amber-600" />
                Patient Queue Management
              </DialogTitle>
              <DialogDescription className="text-slate-600">
                Manage the consultation queue and patient flow
              </DialogDescription>
            </DialogHeader>
            
            {/* Queue Actions */}
            <div className="flex flex-col sm:flex-row gap-2 mb-4">
              <Button 
                onClick={handleCallNext}
                disabled={queueActionLoading === 'call-next' || queue.length === 0}
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white flex-1"
              >
                <Play className="w-4 h-4" />
                {queueActionLoading === 'call-next' ? 'Calling...' : 'Call Next Patient'}
              </Button>
              <Button 
                variant="outline" 
                onClick={loadQueue}
                disabled={queueLoading}
                className="flex items-center gap-2 border-slate-300 text-slate-700 flex-1"
              >
                <Eye className="w-4 h-4" />
                {queueLoading ? 'Refreshing...' : 'Refresh'}
              </Button>
            </div>

            {/* Queue List */}
            <div className="space-y-3">
              {queueLoading ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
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
                  <Card key={item.id} className="p-4 border-0 shadow-sm rounded-xl border-l-4" style={{ borderLeftColor: 
                    item.triageLevel === 'critical' ? '#EF4444' : 
                    item.triageLevel === 'urgent' ? '#F97316' : 
                    '#10B981'
                  }}>
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                      <div className="flex items-start gap-3 flex-1">
                        {/* Position Badge */}
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm ${getPositionColor(item.position)}`}>
                          #{item.position}
                        </div>

                        {/* Patient Info */}
                        <div className="flex-1">
                          <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-2">
                            <h4 className="font-semibold text-slate-800 text-base">
                              {item.visit.patient.user.firstName} {item.visit.patient.user.lastName}
                            </h4>
                            <Badge variant="outline" className={`border ${getTriageColor(item.triageLevel)}`}>
                              <div className="flex items-center gap-1">
                                {getTriageIcon(item.triageLevel)}
                                <span className="text-xs">{item.triageLevel.toUpperCase()}</span>
                              </div>
                            </Badge>
                          </div>
                          
                          <div className="grid grid-cols-1 gap-2 text-sm">
                            <div className="space-y-1">
                              <p className="text-slate-600">
                                <strong>National ID:</strong> {item.visit.patient.nationalId}
                              </p>
                              <p className="text-slate-600">
                                <strong>Gender:</strong> {item.visit.patient.gender}
                              </p>
                              <div className="flex items-center gap-1 text-slate-600">
                                <Phone className="w-3 h-3" />
                                <span>{item.visit.patient.user.phone}</span>
                              </div>
                            </div>
                            <div className="space-y-1">
                              <p className="text-slate-600">
                                <strong>Wait Time:</strong> {formatTime(item.estimatedWaitingTime)}
                              </p>
                              <p className="text-slate-600">
                                <strong>Scheduled:</strong> {item.visit.scheduledAt ? formatTime(item.visit.scheduledAt) : 'Not scheduled'}
                              </p>
                              <p className="text-slate-600">
                                <strong>Emergency:</strong> {item.visit.patient.emergencyContact}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex flex-row sm:flex-col gap-2 justify-end">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleCompletePatient(item.id)}
                          disabled={queueActionLoading === item.id}
                          className="flex items-center gap-1 border-emerald-200 text-emerald-700 hover:bg-emerald-50 flex-1"
                        >
                          <CheckCircle2 className="w-3 h-3" />
                          Complete
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleSkipPatient(item.id)}
                          disabled={queueActionLoading === item.id}
                          className="flex items-center gap-1 border-amber-200 text-amber-700 hover:bg-amber-50 flex-1"
                        >
                          <SkipForward className="w-3 h-3" />
                          Skip
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))
              )}
            </div>
          </DialogContent>
        </Dialog>

        {/* Recent Visits Table */}
        <Card className="bg-white border-0 shadow-sm rounded-2xl">
          <CardHeader className="pb-4 border-b border-slate-100">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <CardTitle className="text-lg font-semibold text-slate-800">Recent Visits</CardTitle>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={loadVisits}
                disabled={visitsLoading}
                className="w-full sm:w-auto border-slate-300 text-slate-700 hover:bg-slate-50"
              >
                <Eye className="w-4 h-4 mr-2" />
                {visitsLoading ? "Loading..." : "Refresh"}
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {visitsLoading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                <p className="text-slate-600 mt-2">Loading visits...</p>
              </div>
            ) : visits.length === 0 ? (
              <div className="text-center py-8">
                <Calendar className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                <p className="text-slate-600">No visits found</p>
                <Button 
                  variant="outline" 
                  className="mt-4 border-slate-300 text-slate-700"
                  onClick={() => setIsVisitDialogOpen(true)}
                >
                  <UserPlus className="w-4 h-4 mr-2" />
                  Create First Visit
                </Button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <div className="min-w-full">
                  <div className="bg-slate-50">
                    <div className="grid grid-cols-3 lg:grid-cols-5 gap-4 p-4 text-xs font-medium text-slate-600 uppercase tracking-wider">
                      <div>Patient</div>
                      <div className="hidden lg:block">Doctor</div>
                      <div className="hidden lg:block">Scheduled</div>
                      <div>Status</div>
                      <div>Triage</div>
                    </div>
                  </div>
                  <div className="divide-y divide-slate-100">
                    {visits.slice(0, 5).map((visit) => (
                      <div key={visit.id} className="p-4 hover:bg-slate-50/50 transition-colors">
                        <div className="grid grid-cols-3 lg:grid-cols-5 gap-4 items-center">
                          <div>
                            <p className="font-medium text-slate-800 text-sm">
                              {visit.patient?.user?.firstName} {visit.patient?.user?.lastName}
                            </p>
                            <p className="text-xs text-slate-500 mt-1">
                              {visit.patient?.nationalId}
                            </p>
                          </div>
                          <div className="hidden lg:block">
                            {visit.doctor ? (
                              <div>
                                <p className="font-medium text-slate-800 text-sm">
                                  Dr. {visit.doctor.user?.firstName} {visit.doctor.user?.lastName}
                                </p>
                                <p className="text-xs text-slate-500 mt-1">
                                  {visit.doctor.specialty}
                                </p>
                              </div>
                            ) : (
                              <span className="text-slate-400 text-sm">Not assigned</span>
                            )}
                          </div>
                          <div className="hidden lg:block">
                            <span className="text-slate-600 text-sm">
                              {visit.scheduledAt ? formatDate(visit.scheduledAt) : 'Not scheduled'}
                            </span>
                          </div>
                          <div>
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusColor(visit.status)}`}>
                              {visit.status.replace('_', ' ')}
                            </span>
                          </div>
                          <div>
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getTriageColor(visit.triageLevel)}`}>
                              {getTriageIcon(visit.triageLevel)}
                              <span className="ml-1">{visit.triageLevel}</span>
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                {visits.length > 5 && (
                  <div className="text-center p-4 border-t border-slate-100">
                    <p className="text-sm text-slate-600">
                      Showing 5 of {visits.length} visits
                    </p>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}