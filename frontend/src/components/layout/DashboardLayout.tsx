import { useAuth } from '../../hooks/useAuth';
import { Button } from '../ui/button';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-blue-600 text-white flex justify-between items-center p-4">
        <h1 className="text-lg font-bold">Smart Health System</h1>
        <div className="flex items-center gap-4">
          <span>{user?.fullName}</span>
          <Button variant="secondary" onClick={logout}>
            Logout
          </Button>
        </div>
      </header>
      <main className="flex-grow bg-gray-50 p-6">{children}</main>
    </div>
  );
}
