import { Button } from "../../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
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
  LogOut,
  Users,
  Calendar,
  FileText,
  Stethoscope,
  BarChart3,
  Settings,
  Activity,
  Clock,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { getCurrentUser, logout } from "../../api/auth";

export default function DoctorDashboard() {
  const user = getCurrentUser();

  const displayName = user
    ? `${user.firstName ?? ''} ${user.lastName ?? ''}`.trim() || user.email
    : 'Guest';

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      completed: { variant: "default" as const, className: "bg-success text-success-foreground" },
      pending: { variant: "secondary" as const, className: "bg-warning text-warning-foreground" },
      cancelled: { variant: "destructive" as const, className: "" },
      scheduled: { variant: "outline" as const, className: "bg-info/10 text-info border-info/30" },
    };

    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.scheduled;
    
    return (
      <Badge variant={config.variant} className={config.className}>
        {status}
      </Badge>
    );
  };

  const getTriageBadge = (triage: string) => {
    const triageConfig = {
      urgent: { className: "bg-destructive text-destructive-foreground", icon: AlertCircle },
      normal: { className: "bg-info text-info-foreground", icon: Activity },
      routine: { className: "bg-secondary text-secondary-foreground", icon: CheckCircle2 },
    };

    const config = triageConfig[triage as keyof typeof triageConfig] || triageConfig.normal;
    const Icon = config.icon;
    
    return (
      <Badge className={config.className}>
        <Icon className="w-3 h-3 mr-1" />
        {triage}
      </Badge>
    );
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border sticky top-0 z-10 shadow-sm">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex items-center justify-center w-12 h-12 rounded-full bg-primary/10">
                <Stethoscope className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-foreground">Doctor Dashboard</h1>
                <p className="text-sm text-muted-foreground">Welcome back, Dr. {user?.firstName}</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-medium text-foreground">{displayName}</p>
                <p className="text-xs text-muted-foreground capitalize">{user?.role}</p>
              </div>
              <Button 
                variant="destructive" 
                onClick={logout}
                className="flex items-center gap-2"
                size="sm"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Logout</span>
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-6 py-8 space-y-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="border-l-4 border-l-primary">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Today's Appointments</p>
                  <h3 className="text-3xl font-bold text-primary mt-2">8</h3>
                </div>
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                  <Calendar className="w-6 h-6 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-secondary">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total Patients</p>
                  <h3 className="text-3xl font-bold text-secondary mt-2">12</h3>
                </div>
                <div className="w-12 h-12 rounded-full bg-secondary/10 flex items-center justify-center">
                  <Users className="w-6 h-6 text-secondary" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-accent">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Pending Consultations</p>
                  <h3 className="text-3xl font-bold text-accent mt-2">3</h3>
                </div>
                <div className="w-12 h-12 rounded-full bg-accent/10 flex items-center justify-center">
                  <Clock className="w-6 h-6 text-accent" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-destructive">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Urgent Cases</p>
                  <h3 className="text-3xl font-bold text-destructive mt-2">5</h3>
                </div>
                <div className="w-12 h-12 rounded-full bg-destructive/10 flex items-center justify-center">
                  <AlertCircle className="w-6 h-6 text-destructive" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Two Column Layout */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          {/* Profile Card */}
          <Card className="xl:col-span-1 shadow-md">
            <CardHeader className="bg-gradient-to-br from-primary/5 to-primary/10 border-b">
              <CardTitle className="text-lg font-semibold flex items-center gap-2">
                <Activity className="w-5 h-5 text-primary" />
                Your Profile
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-5">
              <div className="space-y-2">
                <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Full Name</span>
                <p className="text-base font-semibold text-foreground">
                  Dr. {user?.firstName} {user?.lastName}
                </p>
              </div>

              <div className="space-y-2">
                <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Email</span>
                <p className="text-base font-medium text-foreground break-all">{user?.email}</p>
              </div>

              <div className="space-y-2">
                <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Role</span>
                <Badge className="bg-primary text-primary-foreground capitalize font-medium">
                  {user?.role}
                </Badge>
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <div className="xl:col-span-2 space-y-6">
            <div>
              <h2 className="text-xl font-semibold text-foreground mb-4">Quick Actions</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <Card className="group cursor-pointer hover:shadow-lg transition-all hover:scale-105 border-2 hover:border-primary/30">
                  <CardContent className="p-5">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                        <Users className="w-5 h-5 text-primary" />
                      </div>
                      <CardTitle className="text-base font-semibold">My Patients</CardTitle>
                    </div>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      View and manage your patient list and medical histories.
                    </p>
                  </CardContent>
                </Card>

                <Card className="group cursor-pointer hover:shadow-lg transition-all hover:scale-105 border-2 hover:border-secondary/30">
                  <CardContent className="p-5">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 rounded-lg bg-secondary/10 flex items-center justify-center group-hover:bg-secondary/20 transition-colors">
                        <Calendar className="w-5 h-5 text-secondary" />
                      </div>
                      <CardTitle className="text-base font-semibold">Appointments</CardTitle>
                    </div>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      Check your schedule and manage upcoming appointments.
                    </p>
                  </CardContent>
                </Card>

                <Card className="group cursor-pointer hover:shadow-lg transition-all hover:scale-105 border-2 hover:border-accent/30">
                  <CardContent className="p-5">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center group-hover:bg-accent/20 transition-colors">
                        <FileText className="w-5 h-5 text-accent" />
                      </div>
                      <CardTitle className="text-base font-semibold">Medical Records</CardTitle>
                    </div>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      Access and update patient medical records and prescriptions.
                    </p>
                  </CardContent>
                </Card>

                <Card className="group cursor-pointer hover:shadow-lg transition-all hover:scale-105 border-2 hover:border-info/30">
                  <CardContent className="p-5">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 rounded-lg bg-info/10 flex items-center justify-center group-hover:bg-info/20 transition-colors">
                        <Stethoscope className="w-5 h-5 text-info" />
                      </div>
                      <CardTitle className="text-base font-semibold">Consultations</CardTitle>
                    </div>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      Conduct patient consultations and document visit notes.
                    </p>
                  </CardContent>
                </Card>

                <Card className="group cursor-pointer hover:shadow-lg transition-all hover:scale-105 border-2 hover:border-warning/30">
                  <CardContent className="p-5">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 rounded-lg bg-warning/10 flex items-center justify-center group-hover:bg-warning/20 transition-colors">
                        <BarChart3 className="w-5 h-5 text-warning" />
                      </div>
                      <CardTitle className="text-base font-semibold">Reports</CardTitle>
                    </div>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      Generate medical reports and view analytics.
                    </p>
                  </CardContent>
                </Card>

                <Card className="group cursor-pointer hover:shadow-lg transition-all hover:scale-105 border-2 hover:border-muted/30">
                  <CardContent className="p-5">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 rounded-lg bg-muted/30 flex items-center justify-center group-hover:bg-muted/40 transition-colors">
                        <Settings className="w-5 h-5 text-muted-foreground" />
                      </div>
                      <CardTitle className="text-base font-semibold">Preferences</CardTitle>
                    </div>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      Manage your availability and practice settings.
                    </p>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Visits Section */}
        {user?.visits && user.visits.length > 0 && (
          <Card className="shadow-md">
            <CardHeader className="bg-gradient-to-r from-primary/5 to-transparent border-b">
              <CardTitle className="text-xl font-semibold flex items-center gap-2">
                <FileText className="w-5 h-5 text-primary" />
                Recent Visits
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/30">
                      <TableHead className="font-semibold">Patient Name</TableHead>
                      <TableHead className="font-semibold">Status</TableHead>
                      <TableHead className="font-semibold">Triage</TableHead>
                      <TableHead className="font-semibold">Scheduled Time</TableHead>
                      <TableHead className="font-semibold">Receptionist</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {user.visits.map((visit: any, index: number) => (
                      <TableRow key={index} className="hover:bg-muted/20">
                        <TableCell className="font-medium">{visit.patientName}</TableCell>
                        <TableCell>{getStatusBadge(visit.status)}</TableCell>
                        <TableCell>{getTriageBadge(visit.triage)}</TableCell>
                        <TableCell className="flex items-center gap-2">
                          <Clock className="w-4 h-4 text-muted-foreground" />
                          {visit.scheduledTime}
                        </TableCell>
                        <TableCell className="text-muted-foreground">{visit.receptionist}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}
