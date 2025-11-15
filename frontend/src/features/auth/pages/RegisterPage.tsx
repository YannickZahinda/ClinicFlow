import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { fetchMe, register } from "../../../api/auth";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "../../../components/ui/card";
import { Input } from "../../../components/ui/input";
import { Button } from "../../../components/ui/button";

interface RegisterPageProps {
  onSuccess?: () => void;
  embedded?: boolean;
}

export default function RegisterPage({ onSuccess, embedded = false }: RegisterPageProps) {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    password: "",
    role: "patient",
  });
  const [patientDetails, setPatientDetails] = useState({
    nationalId: "",
    gender: "",
    address: "",
    emergencyContact: "",
    dateOfBirth: "",
  });
  const [doctorDetails, setDoctorDetails] = useState({
    specialty: "",
    yearsOfExperience: "",
    phoneNumber: "",
    address: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function onChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  function onPatientChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) {
    setPatientDetails((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  function onDoctorChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) {
    setDoctorDetails((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    console.log("📝 [REGISTER] Starting registration");

    try {
      let payload: any = { ...form };

      if (form.role === "patient") {
        payload.patient = { ...patientDetails };
      } else if (form.role === "doctor") {
        payload.doctor = {
          ...doctorDetails,
          yearsOfExperience: parseInt(doctorDetails.yearsOfExperience) || 0,
        };
      }

      await register(payload);

      // For normal registration flow, fetch user and navigate to dashboard
      if (!embedded) {
        // const userData = await fetchMe();
        await fetchMe();
        
        navigate("/dashboard", { replace: true });
      } else {
        // For embedded mode (receptionist registering patients), just call success callback
        if (onSuccess) {
          onSuccess();
        }
      }
      
    } catch (err: any) {
      console.error("❌ [REGISTER] Registration failed:", err);
      setError(err.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const renderPatientFields = () => (
    <div className="space-y-4 border-t pt-4">
      <h3 className="font-medium text-gray-700">Patient Information</h3>
      <Input
        name="nationalId"
        placeholder="National ID"
        value={patientDetails.nationalId}
        onChange={onPatientChange}
        required
      />
      <select
        name="gender"
        value={patientDetails.gender}
        onChange={onPatientChange}
        className="w-full border p-2 rounded-md"
        required
      >
        <option value="">Select Gender</option>
        <option value="male">Male</option>
        <option value="female">Female</option>
        <option value="other">Other</option>
      </select>
      <Input
        name="address"
        placeholder="Address"
        value={patientDetails.address}
        onChange={onPatientChange}
        required
      />
      <Input
        name="emergencyContact"
        placeholder="Emergency Contact"
        value={patientDetails.emergencyContact}
        onChange={onPatientChange}
        required
      />
      <Input
        name="dateOfBirth"
        type="date"
        placeholder="Date of Birth"
        value={patientDetails.dateOfBirth}
        onChange={onPatientChange}
        required
      />
    </div>
  );

  const renderDoctorFields = () => (
    <div className="space-y-4 border-t pt-4">
      <h3 className="font-medium text-gray-700">Doctor Information</h3>
      <Input
        name="specialty"
        placeholder="Specialty"
        value={doctorDetails.specialty}
        onChange={onDoctorChange}
        required
      />
      <Input
        name="yearsOfExperience"
        type="number"
        placeholder="Years of Experience"
        value={doctorDetails.yearsOfExperience}
        onChange={onDoctorChange}
        required
      />
      <Input
        name="phoneNumber"
        placeholder="Phone Number"
        value={doctorDetails.phoneNumber}
        onChange={onDoctorChange}
        required
      />
      <Input
        name="address"
        placeholder="Address"
        value={doctorDetails.address}
        onChange={onDoctorChange}
        required
      />
    </div>
  );

  // Embedded mode - just the form without outer layout
  if (embedded) {
    return (
      <form onSubmit={onSubmit}>
        <CardContent className="space-y-4 max-h-[60vh] overflow-y-auto">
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
            placeholder="Phone Number"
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
          
          {/* Force role to be patient in embedded mode for receptionist registration */}
          <input type="hidden" name="role" value="patient" />
          <div className="p-2 bg-blue-50 rounded-md">
            <p className="text-sm text-blue-700 text-center">
              Registering as Patient
            </p>
          </div>

          {renderPatientFields()}

          {error && (
            <div className="text-red-500 text-sm text-center">{error}</div>
          )}
        </CardContent>
        <CardFooter className="flex flex-col space-y-3 pt-4">
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Registering Patient..." : "Register Patient"}
          </Button>
        </CardFooter>
      </form>
    );
  }

  // Normal mode - full page with layout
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
              placeholder="Phone Number"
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

            {form.role === "patient" && renderPatientFields()}
            {form.role === "doctor" && renderDoctorFields()}

            {error && (
              <div className="text-red-500 text-sm text-center">{error}</div>
            )}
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