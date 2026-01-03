import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="bg-white shadow px-6 py-3 flex justify-between items-center">
      {/* LOGO */}
      <h1
        className="text-xl font-bold text-blue-600 cursor-pointer"
        onClick={() => navigate("/dashboard")}
      >
        SaaS App
      </h1>

      {/* NAV LINKS */}
      <div className="flex gap-6 items-center">
        {/* DASHBOARD (ALL ROLES) */}
        <Link to="/dashboard" className="hover:text-blue-600">
          Dashboard
        </Link>

        {/* PROJECTS (TENANT ADMIN + USER ONLY) */}
        {(user?.role === "tenant_admin" || user?.role === "user") && (
          <Link to="/projects" className="hover:text-blue-600">
            Projects
          </Link>
        )}

        {/* USERS (TENANT ADMIN ONLY) */}
        {user?.role === "tenant_admin" && (
          <Link to="/users" className="hover:text-blue-600">
            Users
          </Link>
        )}

        {/* TENANTS (SUPER ADMIN ONLY) */}
        {user?.role === "super_admin" && (
          <Link to="/tenants" className="hover:text-blue-600">
            Tenants
          </Link>
        )}

        {/* USER INFO */}
        <span className="text-sm text-gray-600">
          {user?.fullName} ({user?.role})
        </span>

        {/* LOGOUT */}
        <button
          onClick={handleLogout}
          className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600"
        >
          Logout
        </button>
      </div>
    </nav>
  );
}