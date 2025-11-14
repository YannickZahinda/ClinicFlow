import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { registerUser } from "../api/authApi";
import { useAuth } from "../../../hooks/useAuth";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "../../../components/ui/card";
import { Input } from "../../../components/ui/input";
import { Button } from "../../../components/ui/button";

export default function RegisterPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    password: "",
    role: "patient",
  });
  const [loading, setLoading] = useState(false);

  function onChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      console.log("1. Starting registration...");
      localStorage.removeItem('access_token');
      const payload = {
        firstName: form.firstName,
        lastName: form.lastName,
        email: form.email,
        phone: form.phone,
        password: form.password,
        role: form.role,
      };
      const response = await registerUser(payload);
      console.log("2. Registration response:", response);

      const tokenData = response.data || response;
      const token = tokenData.access_token;
      console.log("3. Token:", token);
      if (!token) throw new Error("No token returned");

      localStorage.setItem("access_token", token);
      console.log("4. Token saved to localStorage");

      console.log("5. Calling login...");
      await login(token);
      console.log("6. Login completed, user should be set");

      navigate("/dashboard");
    } catch (err: unknown) {
      console.error("Register error", err);
      const message = err instanceof Error ? err.message : String(err);
      alert("Registration failed: " + (message || "unknown"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100">
      <Card className="w-full max-w-md p-4 shadow-lg">
        <CardHeader>
          <h2 className="text-2xl font-bold text-center">Create an Account</h2>
        </CardHeader>
        <form onSubmit={onSubmit}>
          <CardContent className="space-y-4">
            <Input
              name="firstName"
              placeholder="First Name"
              onChange={onChange}
              required
            />
            <Input
              name="lastName"
              placeholder="Last Name"
              onChange={onChange}
              required
            />
            <Input
              name="email"
              type="email"
              placeholder="Email"
              onChange={onChange}
              required
            />
            <Input
              name="phone"
              placeholder="phone number"
              onChange={onChange}
              required
            />
            <Input
              name="password"
              type="password"
              placeholder="Password"
              onChange={onChange}
              required
            />
            <select
              name="role"
              value={form.role}
              onChange={onChange}
              className="w-full border p-2 rounded-md"
            >
              <option value="patient">Patient</option>
              <option value="doctor">Doctor</option>
              <option value="admin">Admin</option>
              <option value="receptionist">Receptionist</option>
            </select>
          </CardContent>
          <CardFooter className="flex flex-col space-y-3">
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Registering..." : "Register"}
            </Button>
            <Button
              variant="link"
              onClick={() => navigate("/login")}
              className="text-sm text-blue-500"
            >
              Already have an account? Login
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
