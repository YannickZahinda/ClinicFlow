import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "../components/ui/dialog";
import { Input } from "../components/ui/input";
import { 
  UserPlus, 
  Users, 
  Search,
  Eye,
  Download,
  Filter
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
        variant: "destructive"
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
      description: "Patient registered successfully"
    });
  };

  const filteredPatients = patients.filter(patient => 
    patient.user?.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    patient.user?.lastName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    patient.nationalId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    patient.user?.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold cursor-pointer" onClick={() => navigate('/dashboard')}>Manage Patients</h1>
          <p className="text-gray-600 mt-2">
            Register new patients and manage existing patient records
          </p>
        </div>
        
        <Dialog open={isRegisterDialogOpen} onOpenChange={setIsRegisterDialogOpen}>
          <DialogTrigger asChild>
            <Button className="flex items-center gap-2">
              <UserPlus className="w-4 h-4" />
              Register New Patient
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Register New Patient</DialogTitle>
              <DialogDescription>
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

      {/* Search and Filters */}
      <Card>
        <CardContent className="p-4 sm:p-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Search patients by name, ID, or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Button variant="outline" className="flex items-center gap-2">
              <Filter className="w-4 h-4" />
              Filter
            </Button>
            <Button variant="outline" className="flex items-center gap-2">
              <Download className="w-4 h-4" />
              Export
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Patients List */}
      <Card>
        <CardHeader className="border-b">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <CardTitle className="text-xl">
              Patients ({filteredPatients.length})
            </CardTitle>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={loadPatients}
              disabled={loading}
              className="flex items-center gap-2"
            >
              <Eye className="w-4 h-4" />
              {loading ? "Refreshing..." : "Refresh"}
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
              <p className="text-muted-foreground mt-2">Loading patients...</p>
            </div>
          ) : filteredPatients.length === 0 ? (
            <div className="text-center py-12">
              <Users className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground text-lg mb-2">
                {searchTerm ? "No patients match your search" : "No patients found"}
              </p>
              <p className="text-muted-foreground mb-4">
                {searchTerm ? "Try adjusting your search terms" : "Get started by registering a new patient"}
              </p>
              <Button onClick={() => setIsRegisterDialogOpen(true)}>
                <UserPlus className="w-4 h-4 mr-2" />
                Register First Patient
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="text-left py-4 px-4 text-sm font-medium text-muted-foreground">Patient Info</th>
                    <th className="text-left py-4 px-4 text-sm font-medium text-muted-foreground">Contact</th>
                    <th className="text-left py-4 px-4 text-sm font-medium text-muted-foreground">Medical Info</th>
                    <th className="text-left py-4 px-4 text-sm font-medium text-muted-foreground">Registration Date</th>
                    <th className="text-left py-4 px-4 text-sm font-medium text-muted-foreground">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredPatients.map((patient) => (
                    <tr key={patient.id} className="border-b hover:bg-muted/25 transition-colors">
                      <td className="py-4 px-4">
                        <div>
                          <p className="font-medium text-foreground">
                            {patient.user?.firstName} {patient.user?.lastName}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            National ID: {patient.nationalId}
                          </p>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <div>
                          <p className="text-foreground">{patient.user?.email}</p>
                          <p className="text-sm text-muted-foreground">
                            {patient.user?.phone || 'No phone'}
                          </p>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <div>
                          <p className="text-foreground capitalize">{patient.gender}</p>
                          <p className="text-sm text-muted-foreground">
                            DOB: {formatDate(patient.dateOfBirth)}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            Emergency: {patient.emergencyContact}
                          </p>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <p className="text-sm text-muted-foreground">
                          {formatDate(patient.createdAt)}
                        </p>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex gap-2">
                          <Button variant="outline" size="sm">
                            View
                          </Button>
                          <Button variant="outline" size="sm">
                            Edit
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}