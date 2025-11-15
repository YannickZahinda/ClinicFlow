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
  ClipboardList,
  Activity,
  Clock,
  Eye,
  ListOrdered,
  Play,
  SkipForward,
  CheckCircle2,
  AlertTriangle,
  Clock4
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

  // Load visits when component mounts
  useEffect(() => {
    loadVisits();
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
      case 'waiting': return 'bg-yellow-100 text-yellow-800';
      case 'in_consultation': return 'bg-blue-100 text-blue-800';
      case 'completed': return 'bg-green-100 text-green-800';
      case 'missed': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getTriageColor = (triage: string) => {
    switch (triage) {
      case 'critical': return 'bg-red-100 text-red-800 border-red-300';
      case 'urgent': return 'bg-orange-100 text-orange-800 border-orange-300';
      case 'normal': return 'bg-green-100 text-green-800 border-green-300';
      default: return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const getTriageIcon = (triage: string) => {
    switch (triage) {
      case 'critical': return <AlertTriangle className="w-4 h-4" />;
      case 'urgent': return <Clock4 className="w-4 h-4" />;
      case 'normal': return <CheckCircle2 className="w-4 h-4" />;
      default: return <Clock4 className="w-4 h-4" />;
    }
  };

  const getPositionColor = (position: number) => {
    if (position === 1) return 'bg-green-500 text-white';
    if (position <= 3) return 'bg-blue-500 text-white';
    if (position <= 5) return 'bg-yellow-500 text-white';
    return 'bg-gray-500 text-white';
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header - Sticky */}
      <div className="sticky top-0 z-10 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b">
        <div className="container mx-auto px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div 
              className="cursor-pointer hover:opacity-80 transition-opacity"
              onClick={() => navigate('/dashboard')}
            >
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight">
                Receptionist Dashboard
              </h1>
              <p className="text-sm sm:text-base text-muted-foreground mt-1">
                Manage patients, visits, doctors, and system operations
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-6 sm:px-6 lg:px-8 space-y-6">
        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <Card className="border-l-4 border-l-primary">
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <Users className="w-5 h-5 sm:w-6 sm:h-6 text-primary" />
                </div>
                <div>
                  <p className="text-xs sm:text-sm text-muted-foreground">Total Patients</p>
                  <p className="text-xl sm:text-2xl font-bold text-foreground">{patients.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-secondary">
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-secondary/10 rounded-lg">
                  <Calendar className="w-5 h-5 sm:w-6 sm:h-6 text-secondary" />
                </div>
                <div>
                  <p className="text-xs sm:text-sm text-muted-foreground">Today's Visits</p>
                  <p className="text-xl sm:text-2xl font-bold text-foreground">{todaysVisits.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-warning">
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-warning/10 rounded-lg">
                  <Clock className="w-5 h-5 sm:w-6 sm:h-6 text-warning" />
                </div>
                <div>
                  <p className="text-xs sm:text-sm text-muted-foreground">Waiting</p>
                  <p className="text-xl sm:text-2xl font-bold text-foreground">{waitingVisits.length}</p>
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
                  <p className="text-xs sm:text-sm text-muted-foreground">Completed</p>
                  <p className="text-xl sm:text-2xl font-bold text-foreground">{completedVisits.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card>
          <CardHeader className="border-b">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <CardTitle className="text-lg sm:text-xl">Quick Actions</CardTitle>
              <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
                <Dialog open={isVisitDialogOpen} onOpenChange={setIsVisitDialogOpen}>
                  <DialogTrigger asChild>
                    <Button size="sm" className="w-full sm:w-auto">
                      <UserPlus className="w-4 h-4 mr-2" />
                      Add Visit
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[500px]">
                    <DialogHeader>
                      <DialogTitle>Create New Visit</DialogTitle>
                      <DialogDescription>
                        Select a patient, doctor and schedule a visit with triage level
                      </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleVisitSubmit} className="space-y-4 mt-4">
                      <div className="space-y-2">
                        <Label htmlFor="patient">Patient *</Label>
                        <Select 
                          value={visitFormData.patientId} 
                          onValueChange={(value: string) => setVisitFormData({ ...visitFormData, patientId: value })}
                        >
                          <SelectTrigger id="patient">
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
                        <Label htmlFor="doctor">Doctor *</Label>
                        <Select 
                          value={visitFormData.doctorId} 
                          onValueChange={(value: string) => setVisitFormData({ ...visitFormData, doctorId: value })}
                        >
                          <SelectTrigger id="doctor">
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
                        <Label htmlFor="triage">Triage Level</Label>
                        <Select 
                          value={visitFormData.triageLevel} 
                          onValueChange={(value: string) => setVisitFormData({ ...visitFormData, triageLevel: value })}
                        >
                          <SelectTrigger id="triage">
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
                        <Label htmlFor="scheduledAt">Scheduled Date & Time *</Label>
                        <Input
                          id="scheduledAt"
                          type="datetime-local"
                          value={visitFormData.scheduledAt}
                          onChange={(e) => setVisitFormData({ ...visitFormData, scheduledAt: e.target.value })}
                          required
                        />
                      </div>

                      <Button type="submit" className="w-full">
                        Create Visit
                      </Button>
                    </form>
                  </DialogContent>
                </Dialog>

                <Dialog open={isVisitsDialogOpen} onOpenChange={setIsVisitsDialogOpen}>
                  <DialogTrigger asChild>
                    <Button variant="outline" size="sm" className="w-full sm:w-auto">
                      <Calendar className="w-4 h-4 mr-2" />
                      View All Visits
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[900px] max-h-[80vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>All Visits</DialogTitle>
                      <DialogDescription>
                        View and manage all patient visits
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      {visitsLoading ? (
                        <div className="text-center py-8">
                          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                          <p className="text-muted-foreground mt-2">Loading visits...</p>
                        </div>
                      ) : visits.length === 0 ? (
                        <div className="text-center py-8">
                          <Calendar className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                          <p className="text-muted-foreground">No visits found</p>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {visits.map((visit) => (
                            <Card key={visit.id} className="p-4">
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                  <h4 className="font-semibold text-lg mb-2">Patient Information</h4>
                                  <p className="text-sm">
                                    <strong>Name:</strong> {visit.patient?.user?.firstName} {visit.patient?.user?.lastName}
                                  </p>
                                  <p className="text-sm">
                                    <strong>National ID:</strong> {visit.patient?.nationalId}
                                  </p>
                                  <p className="text-sm">
                                    <strong>Gender:</strong> {visit.patient?.gender}
                                  </p>
                                </div>
                                <div>
                                  <h4 className="font-semibold text-lg mb-2">Visit Details</h4>
                                  <p className="text-sm">
                                    <strong>Doctor:</strong> Dr. {visit.doctor?.user?.firstName} {visit.doctor?.user?.lastName}
                                  </p>
                                  <p className="text-sm">
                                    <strong>Specialty:</strong> {visit.doctor?.specialty}
                                  </p>
                                  <p className="text-sm">
                                    <strong>Status:</strong> 
                                    <span className={`ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(visit.status)}`}>
                                      {visit.status.replace('_', ' ')}
                                    </span>
                                  </p>
                                  <p className="text-sm">
                                    <strong>Triage:</strong> 
                                    <span className={`ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getTriageColor(visit.triageLevel)}`}>
                                      {visit.triageLevel}
                                    </span>
                                  </p>
                                  <p className="text-sm">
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
          <CardContent className="p-4 sm:p-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <Card 
                className="p-4 cursor-pointer hover:shadow-md transition-shadow border-l-4 border-l-primary"
                onClick={() => navigate('/manage-patients')}
              >
                <div className="flex items-center gap-3 mb-2">
                  <Users className="w-5 h-5 text-primary" />
                  <CardTitle className="text-base sm:text-lg">Manage Patients</CardTitle>
                </div>
                <p className="text-xs sm:text-sm text-muted-foreground">
                  Register, view and update patient information.
                </p>
              </Card>

              <Card 
                className="p-4 cursor-pointer hover:shadow-md transition-shadow border-l-4 border-l-secondary"
                onClick={() => setIsVisitsDialogOpen(true)}
              >
                <div className="flex items-center gap-3 mb-2">
                  <ClipboardList className="w-5 h-5 text-secondary" />
                  <CardTitle className="text-base sm:text-lg">Doctors & Visits</CardTitle>
                </div>
                <p className="text-xs sm:text-sm text-muted-foreground">
                  Check schedules, appointments and doctor details.
                </p>
              </Card>

              <Card 
                className="p-4 cursor-pointer hover:shadow-md transition-shadow border-l-4 border-l-purple-500"
                onClick={() => setIsQueueDialogOpen(true)}
              >
                <div className="flex items-center gap-3 mb-2">
                  <ListOrdered className="w-5 h-5 text-purple-500" />
                  <CardTitle className="text-base sm:text-lg">Patient Queue</CardTitle>
                </div>
                <p className="text-xs sm:text-sm text-muted-foreground">
                  Manage patient queue and consultation flow.
                </p>
              </Card>
            </div>
          </CardContent>
        </Card>

        {/* Queue Dialog */}
        <Dialog open={isQueueDialogOpen} onOpenChange={setIsQueueDialogOpen}>
          <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <ListOrdered className="w-5 h-5 text-purple-500" />
                Patient Queue Management
              </DialogTitle>
              <DialogDescription>
                Manage the consultation queue and patient flow
              </DialogDescription>
            </DialogHeader>
            
            {/* Queue Actions */}
            <div className="flex gap-2 mb-4">
              <Button 
                onClick={handleCallNext}
                disabled={queueActionLoading === 'call-next' || queue.length === 0}
                className="flex items-center gap-2"
              >
                <Play className="w-4 h-4" />
                {queueActionLoading === 'call-next' ? 'Calling...' : 'Call Next Patient'}
              </Button>
              <Button 
                variant="outline" 
                onClick={loadQueue}
                disabled={queueLoading}
                className="flex items-center gap-2"
              >
                <Eye className="w-4 h-4" />
                {queueLoading ? 'Refreshing...' : 'Refresh'}
              </Button>
            </div>

            {/* Queue List */}
            <div className="space-y-3">
              {queueLoading ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                  <p className="text-muted-foreground mt-2">Loading queue...</p>
                </div>
              ) : queue.length === 0 ? (
                <div className="text-center py-8">
                  <ListOrdered className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No patients in queue</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Patients will appear here when visits are created
                  </p>
                </div>
              ) : (
                queue.map((item) => (
                  <Card key={item.id} className="p-4 border-l-4" style={{ borderLeftColor: 
                    item.triageLevel === 'critical' ? '#ef4444' : 
                    item.triageLevel === 'urgent' ? '#f97316' : 
                    '#22c55e'
                  }}>
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-4 flex-1">
                        {/* Position Badge */}
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg ${getPositionColor(item.position)}`}>
                          #{item.position}
                        </div>

                        {/* Patient Info */}
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <h4 className="font-semibold text-lg">
                              {item.visit.patient.user.firstName} {item.visit.patient.user.lastName}
                            </h4>
                            <Badge variant="outline" className={getTriageColor(item.triageLevel)}>
                              <div className="flex items-center gap-1">
                                {getTriageIcon(item.triageLevel)}
                                {item.triageLevel.toUpperCase()}
                              </div>
                            </Badge>
                          </div>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                            <div>
                              <p><strong>National ID:</strong> {item.visit.patient.nationalId}</p>
                              <p><strong>Gender:</strong> {item.visit.patient.gender}</p>
                              <p><strong>Phone:</strong> {item.visit.patient.user.phone}</p>
                            </div>
                            <div>
                              <p><strong>Estimated Wait:</strong> {formatTime(item.estimatedWaitingTime)}</p>
                              <p><strong>Scheduled:</strong> {item.visit.scheduledAt ? formatTime(item.visit.scheduledAt) : 'Not scheduled'}</p>
                              <p><strong>Emergency Contact:</strong> {item.visit.patient.emergencyContact}</p>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex flex-col gap-2 ml-4">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleCompletePatient(item.id)}
                          disabled={queueActionLoading === item.id}
                          className="flex items-center gap-1"
                        >
                          <CheckCircle2 className="w-3 h-3" />
                          Complete
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleSkipPatient(item.id)}
                          disabled={queueActionLoading === item.id}
                          className="flex items-center gap-1"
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
        <Card>
          <CardHeader className="border-b">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <CardTitle className="text-lg sm:text-xl">Recent Visits</CardTitle>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={loadVisits}
                disabled={visitsLoading}
                className="w-full sm:w-auto"
              >
                <Eye className="w-4 h-4 mr-2" />
                {visitsLoading ? "Loading..." : "Refresh"}
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-4 sm:p-6">
            {visitsLoading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                <p className="text-muted-foreground mt-2">Loading visits...</p>
              </div>
            ) : visits.length === 0 ? (
              <div className="text-center py-8">
                <Calendar className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No visits found</p>
                <Button 
                  variant="outline" 
                  className="mt-4"
                  onClick={() => setIsVisitDialogOpen(true)}
                >
                  <UserPlus className="w-4 h-4 mr-2" />
                  Create First Visit
                </Button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-2 text-sm font-medium text-muted-foreground">Patient</th>
                      <th className="text-left py-3 px-2 text-sm font-medium text-muted-foreground">Doctor</th>
                      <th className="text-left py-3 px-2 text-sm font-medium text-muted-foreground">Scheduled</th>
                      <th className="text-left py-3 px-2 text-sm font-medium text-muted-foreground">Status</th>
                      <th className="text-left py-3 px-2 text-sm font-medium text-muted-foreground">Triage</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visits.slice(0, 10).map((visit) => (
                      <tr key={visit.id} className="border-b hover:bg-muted/50">
                        <td className="py-3 px-2">
                          <div>
                            <p className="font-medium">
                              {visit.patient?.user?.firstName} {visit.patient?.user?.lastName}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              {visit.patient?.nationalId}
                            </p>
                          </div>
                        </td>
                        <td className="py-3 px-2">
                          {visit.doctor ? (
                            <div>
                              <p className="font-medium">
                                Dr. {visit.doctor.user?.firstName} {visit.doctor.user?.lastName}
                              </p>
                              <p className="text-sm text-muted-foreground">
                                {visit.doctor.specialty}
                              </p>
                            </div>
                          ) : (
                            <span className="text-muted-foreground">Not assigned</span>
                          )}
                        </td>
                        <td className="py-3 px-2">
                          {visit.scheduledAt ? formatDate(visit.scheduledAt) : 'Not scheduled'}
                        </td>
                        <td className="py-3 px-2">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(visit.status)}`}>
                            {visit.status.replace('_', ' ')}
                          </span>
                        </td>
                        <td className="py-3 px-2">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getTriageColor(visit.triageLevel)}`}>
                            {visit.triageLevel}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {visits.length > 10 && (
                  <div className="text-center mt-4">
                    <p className="text-sm text-muted-foreground">
                      Showing 10 of {visits.length} visits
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