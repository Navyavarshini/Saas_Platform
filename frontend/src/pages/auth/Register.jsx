import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";

export default function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    organizationName: "",
    subdomain: "",
    adminEmail: "",
    adminFullName: "",
    password: "",
    confirmPassword: "",
    agree: false
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({
      ...form,
      [name]: type === "checkbox" ? checked : value
    });
  };

  const validate = () => {
    if (
      !form.organizationName ||
      !form.subdomain ||
      !form.adminEmail ||
      !form.adminFullName ||
      !form.password ||
      !form.confirmPassword
    ) {
      return "All fields are required";
    }

    if (form.password.length < 6) {
      return "Password must be at least 6 characters";
    }

    if (form.password !== form.confirmPassword) {
      return "Passwords do not match";
    }

    if (!form.agree) {
      return "You must agree to terms & conditions";
    }

    return null;
  };

  const handleSubmit = async () => {
    setError("");
    setSuccess("");

    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      setLoading(true);

      await api.post("/auth/register-tenant", {
        tenantName: form.organizationName,
        subdomain: form.subdomain.toLowerCase(),
        adminEmail: form.adminEmail,
        adminFullName: form.adminFullName,
        adminPassword: form.password
      });

      setSuccess("Tenant registered successfully! Redirecting to login...");

      setTimeout(() => {
        navigate("/login");
      }, 1500);
    } catch (err) {
      setError(
        err.response?.data?.message || "Registration failed"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white p-6 rounded shadow w-96">
        <h2 className="text-2xl font-bold mb-4">Register Tenant</h2>

        {error && <p className="text-red-600 mb-2">{error}</p>}
        {success && <p className="text-green-600 mb-2">{success}</p>}

        <input
          name="organizationName"
          placeholder="Organization Name"
          className="w-full border p-2 mb-2"
          onChange={handleChange}
        />

        <input
          name="subdomain"
          placeholder="Subdomain"
          className="w-full border p-2 mb-1"
          onChange={handleChange}
        />
        <p className="text-sm text-gray-500 mb-2">
          Preview: {form.subdomain || "your-org"}.yourapp.com
        </p>

        <input
          name="adminEmail"
          type="email"
          placeholder="Admin Email"
          className="w-full border p-2 mb-2"
          onChange={handleChange}
        />

        <input
          name="adminFullName"
          placeholder="Admin Full Name"
          className="w-full border p-2 mb-2"
          onChange={handleChange}
        />

        <input
          name="password"
          type="password"
          placeholder="Password"
          className="w-full border p-2 mb-2"
          onChange={handleChange}
        />

        <input
          name="confirmPassword"
          type="password"
          placeholder="Confirm Password"
          className="w-full border p-2 mb-2"
          onChange={handleChange}
        />

        <label className="flex items-center gap-2 mb-3 text-sm">
          <input
            type="checkbox"
            name="agree"
            onChange={handleChange}
          />
          I agree to terms & conditions
        </label>

        <button
          disabled={loading}
          onClick={handleSubmit}
          className="w-full bg-blue-600 text-white p-2 rounded"
        >
          {loading ? "Registering..." : "Register"}
        </button>

        <p
          onClick={() => navigate("/login")}
          className="text-sm text-blue-600 mt-3 cursor-pointer text-center"
        >
          Already have an account? Login
        </p>
      </div>
    </div>
  );
}