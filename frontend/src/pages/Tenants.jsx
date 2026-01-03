import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import api from "../api/axios";

export default function Tenants() {
  const [tenants, setTenants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadTenants();
  }, []);

  const loadTenants = async () => {
    try {
      setLoading(true);
      const res = await api.get("/tenants");
      setTenants(res.data.data.tenants || []);
    } catch (err) {
      setError("Failed to load tenants");
    } finally {
      setLoading(false);
    }
  };

  const toggleStatus = async (tenant) => {
    try {
      await api.patch(`/tenants/${tenant.id}/status`, {
        isActive: !tenant.is_active
      });
      loadTenants();
    } catch {
      alert("Action failed");
    }
  };

  if (loading) return <p className="mt-20 text-center">Loading tenants...</p>;
  if (error) return <p className="mt-20 text-center text-red-600">{error}</p>;

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />

      <div className="max-w-6xl mx-auto p-6">
        <h1 className="text-2xl font-bold mb-4">Tenants</h1>

        <div className="overflow-x-auto">
          <table className="w-full bg-white shadow rounded">
            <thead className="bg-gray-100">
              <tr>
                <th className="p-3 text-left">Organization</th>
                <th className="p-3 text-left">Subdomain</th>
                <th className="p-3 text-left">Admin Email</th>
                <th className="p-3 text-left">Status</th>
                <th className="p-3 text-left">Created</th>
                <th className="p-3 text-left">Action</th>
              </tr>
            </thead>

            <tbody>
              {tenants.length === 0 && (
                <tr>
                  <td colSpan="6" className="p-6 text-center text-gray-500">
                    No tenants found
                  </td>
                </tr>
              )}

              {tenants.map((t) => (
                <tr key={t.id} className="border-t">
                  <td className="p-3">{t.name}</td>
                  <td className="p-3">{t.subdomain}</td>

                  <td className="p-3">
                    {t.admin_email || (
                      <span className="text-gray-400 italic">
                        Not assigned
                      </span>
                    )}
                  </td>

                  <td className="p-3">
                    <span
                      className={`px-2 py-1 rounded text-sm ${
                        t.is_active
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {t.is_active ? "Active" : "Inactive"}
                    </span>
                  </td>

                  <td className="p-3">
                    {new Date(t.created_at).toLocaleDateString()}
                  </td>

                  <td className="p-3">
                    <button
                      onClick={() => toggleStatus(t)}
                      className={`px-3 py-1 rounded text-white ${
                        t.is_active ? "bg-red-500" : "bg-green-600"
                      }`}
                    >
                      {t.is_active ? "Deactivate" : "Activate"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}