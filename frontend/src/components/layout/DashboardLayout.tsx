import { Link } from "react-router-dom";
import { logout, getCurrentUser } from "../../api/auth";
import { Button } from "../ui/button";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = getCurrentUser();

  const displayName = user
    ? `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim() || user.email
    : "Guest";

  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-blue-600 text-white flex justify-between items-center p-4">
        <h1 className="text-lg font-bold">Smart Health System</h1>
        <div className="flex items-center gap-4">
          <Link
            to="/profile"
            className="text-white hover:text-gray-200 transition-colors"
          >
            Profile
          </Link>
          <span>{displayName}</span>
          <Button variant="secondary" onClick={logout}>
            Logout
          </Button>
        </div>
      </header>
      <main className="flex-grow bg-gray-50 p-6">{children}</main>
    </div>
  );
}
