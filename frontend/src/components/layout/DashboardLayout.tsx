import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "../ui/button";
import { Sheet, SheetContent, SheetTrigger } from "../ui/sheet";
import {
  Menu,
  User,
  LogOut,
  X,
  Home,
  Users,
  Calendar,
  Settings
} from "lucide-react";
import { logout, getCurrentUser } from "../../api/auth";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const user = getCurrentUser();

  const displayName = user
    ? `${user.firstName ?? ''} ${user.lastName ?? ''}`.trim() || user.email
    : 'Guest';

  const handleLogout = () => {
    logout();
    setIsMobileMenuOpen(false);
  };

  const handleNavigation = () => {
    setIsMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      {/* Header */}
      <header className="bg-blue-600 text-white sticky top-0 z-50 shadow-lg">
        <div className="container mx-auto">
          {/* Desktop Header */}
          <div className="hidden md:flex justify-between items-center px-4 py-3">
            <Link 
              to="/dashboard" 
              className="flex items-center gap-2 hover:opacity-90 transition-opacity"
            >
              <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
                <Home className="w-4 h-4" />
              </div>
              <h1 className="text-xl font-bold">Smart Health System</h1>
            </Link>
            
            <div className="flex items-center gap-4">
              <Link
                to="/profile"
                className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-white/10 transition-colors"
              >
                <User className="w-4 h-4" />
                <span className="hidden lg:inline">Profile</span>
              </Link>
              <span className="hidden sm:inline text-sm bg-white/10 px-3 py-1 rounded-full">
                {displayName}
              </span>
              <Button 
                variant="secondary" 
                onClick={logout}
                size="sm"
                className="flex items-center gap-2 bg-white text-blue-600 hover:bg-gray-100"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Logout</span>
              </Button>
            </div>
          </div>

          {/* Mobile Header */}
          <div className="md:hidden flex justify-between items-center px-4 py-3">
            <div className="flex items-center gap-3">
              <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon" className="text-white hover:bg-white/20">
                    <Menu className="w-5 h-5" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-80 bg-white p-0">
                  <div className="flex flex-col h-full">
                    {/* Mobile Menu Header */}
                    <div className="bg-blue-600 text-white p-4">
                      <div className="flex items-center justify-between mb-4">
                        <h2 className="text-lg font-bold">Menu</h2>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setIsMobileMenuOpen(false)}
                          className="text-white hover:bg-white/20"
                        >
                          <X className="w-5 h-5" />
                        </Button>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                          <User className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="font-medium">{displayName}</p>
                          <p className="text-sm text-white/80 capitalize">{user?.role}</p>
                        </div>
                      </div>
                    </div>

                    {/* Mobile Menu Navigation */}
                    <nav className="flex-1 p-4">
                      <div className="space-y-2">
                        <Link
                          to="/dashboard"
                          onClick={handleNavigation}
                          className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-100 transition-colors text-gray-700"
                        >
                          <Home className="w-5 h-5" />
                          <span>Dashboard</span>
                        </Link>

                        <Link
                          to="/profile"
                          onClick={handleNavigation}
                          className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-100 transition-colors text-gray-700"
                        >
                          <User className="w-5 h-5" />
                          <span>Profile</span>
                        </Link>

                        {user?.role === 'receptionist' && (
                          <Link
                            to="/manage-patients"
                            onClick={handleNavigation}
                            className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-100 transition-colors text-gray-700"
                          >
                            <Users className="w-5 h-5" />
                            <span>Manage Patients</span>
                          </Link>
                        )}

                        <Link
                          to="/appointments"
                          onClick={handleNavigation}
                          className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-100 transition-colors text-gray-700"
                        >
                          <Calendar className="w-5 h-5" />
                          <span>Appointments</span>
                        </Link>

                        <Link
                          to="/settings"
                          onClick={handleNavigation}
                          className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-100 transition-colors text-gray-700"
                        >
                          <Settings className="w-5 h-5" />
                          <span>Settings</span>
                        </Link>
                      </div>
                    </nav>

                    {/* Mobile Menu Footer */}
                    <div className="p-4 border-t">
                      <Button
                        onClick={handleLogout}
                        variant="destructive"
                        className="w-full flex items-center gap-2"
                      >
                        <LogOut className="w-4 h-4" />
                        Logout
                      </Button>
                    </div>
                  </div>
                </SheetContent>
              </Sheet>

              <Link 
                to="/dashboard" 
                className="flex items-center gap-2 hover:opacity-90 transition-opacity"
              >
                <h1 className="text-lg font-bold">SHS</h1>
              </Link>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-sm bg-white/10 px-2 py-1 rounded-full truncate max-w-[120px]">
                {displayName.split(' ')[0]}
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 container mx-auto px-3 sm:px-4 py-4 sm:py-6 pb-16 md:pb-6">
        <div className="bg-white rounded-lg shadow-sm border min-h-[calc(100vh-140px)] sm:min-h-[calc(100vh-120px)]">
          {children}
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t shadow-lg z-40">
        <div className="flex justify-around items-center py-2">
          <Link
            to="/dashboard"
            className="flex flex-col items-center gap-1 p-2 text-gray-600 hover:text-blue-600 transition-colors"
          >
            <Home className="w-5 h-5" />
            <span className="text-xs">Home</span>
          </Link>

          <Link
            to="/profile"
            className="flex flex-col items-center gap-1 p-2 text-gray-600 hover:text-blue-600 transition-colors"
          >
            <User className="w-5 h-5" />
            <span className="text-xs">Profile</span>
          </Link>

          {user?.role === 'receptionist' && (
            <Link
              to="/manage-patients"
              className="flex flex-col items-center gap-1 p-2 text-gray-600 hover:text-blue-600 transition-colors"
            >
              <Users className="w-5 h-5" />
              <span className="text-xs">Patients</span>
            </Link>
          )}

          <Link
            to="/appointments"
            className="flex flex-col items-center gap-1 p-2 text-gray-600 hover:text-blue-600 transition-colors"
          >
            <Calendar className="w-5 h-5" />
            <span className="text-xs">Visits</span>
          </Link>
        </div>
      </nav>
    </div>
  );
}