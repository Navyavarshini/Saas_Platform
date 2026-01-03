import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";

export default function Users() {
  const { user } = useAuth();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  /* ================= FILTERS ================= */
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  /* ================= MODAL ================= */
  const [showModal, setShowModal] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [editUser, setEditUser] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  /* ================= FORM ================= */
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    password: "",
    role: "user",
    isActive: true
  });

  /* ================= LOAD USERS ================= */
  useEffect(() => {
    if (user?.tenant_id) loadUsers();
  }, [user?.tenant_id]);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/tenants/${user.tenant_id}/users`);
      setUsers(res.data.data.users || []);
    } finally {
      setLoading(false);
    }
  };

  /* ================= MODAL HANDLERS ================= */
  const openCreate = () => {
    setIsEdit(false);
    setEditUser(null);
    setForm({
      fullName: "",
      email: "",
      password: "",
      role: "user",
      isActive: true
    });
    setShowModal(true);
  };

  const openEdit = (u) => {
    setIsEdit(true);
    setEditUser(u);
    setForm({
      fullName: u.full_name,
      email: u.email,
      password: "",
      role: u.role,
      isActive: u.is_active
    });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setError("");
  };

  /* ================= SAVE (CREATE / EDIT) ================= */
  const handleSubmit = async () => {
    try {
      setSaving(true);
      setError("");

      if (isEdit) {
        // Update name + email
        await api.put(
          `/tenants/${user.tenant_id}/users/${editUser.id}`,
          { fullName: form.fullName, email: form.email }
        );

        // Update role
        if (editUser.role !== form.role) {
          await api.patch(
            `/tenants/${user.tenant_id}/users/${editUser.id}/role`,
            { newRole: form.role }
          );
        }

        // Update status
        if (editUser.is_active !== form.isActive) {
          await api.patch(
            `/tenants/${user.tenant_id}/users/${editUser.id}/status`,
            { isActive: form.isActive }
          );
        }
      } else {
        // Create user
        await api.post(`/tenants/${user.tenant_id}/users`, form);
      }

      closeModal();
      await loadUsers();
    } catch (err) {
      setError(err.response?.data?.message || "Action failed");
    } finally {
      setSaving(false);
    }
  };

  /* ================= TOGGLE ACTIVE / INACTIVE ================= */
  const toggleUserStatus = async (u) => {
    try {
      await api.patch(
        `/tenants/${user.tenant_id}/users/${u.id}/status`,
        { isActive: !u.is_active }
      );
      await loadUsers();
    } catch {
      alert("Failed to update user status");
    }
  };

  /* ================= FILTER LOGIC ================= */
  const filteredUsers = users.filter((u) => {
    const matchSearch =
      !search ||
      u.full_name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase());

    const matchRole = !roleFilter || u.role === roleFilter;

    const matchStatus =
      statusFilter === "all"
        ? true
        : statusFilter === "active"
        ? u.is_active
        : !u.is_active;

    return matchSearch && matchRole && matchStatus;
  });

  if (loading) return <p className="mt-20 text-center">Loading users...</p>;

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />

      <div className="max-w-6xl mx-auto p-6">
        <div className="flex justify-between mb-4">
          <h1 className="text-2xl font-bold">Users</h1>
          <button
            onClick={openCreate}
            className="bg-blue-600 text-white px-4 py-2 rounded"
          >
            + Add User
          </button>
        </div>

        {/* FILTER BAR */}
        <div className="grid grid-cols-4 gap-3 mb-4">
          <input
            className="border p-2"
            placeholder="Search name/email"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            className="border p-2"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
          >
            <option value="">All Roles</option>
            <option value="tenant_admin">Tenant Admin</option>
            <option value="user">User</option>
          </select>

          <select
            className="border p-2"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>

          <button
            className="border"
            onClick={() => {
              setSearch("");
              setRoleFilter("");
              setStatusFilter("all");
            }}
          >
            Reset
          </button>
        </div>

        {/* TABLE */}
        <table className="w-full bg-white shadow">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-3">Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.map((u) => (
              <tr
                key={u.id}
                className={!u.is_active ? "bg-gray-50 text-gray-400" : ""}
              >
                <td className="p-3">{u.full_name}</td>
                <td>{u.email}</td>
                <td>{u.role}</td>
                <td>{u.is_active ? "Active" : "Inactive"}</td>
                <td className="space-x-3">
                  <button
                    onClick={() => openEdit(u)}
                    className="text-blue-600"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => toggleUserStatus(u)}
                    className={u.is_active ? "text-red-600" : "text-green-600"}
                  >
                    {u.is_active ? "Deactivate" : "Activate"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* MODAL */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center">
          <div className="bg-white p-6 rounded w-96">
            <h3 className="text-lg font-semibold mb-4">
              {isEdit ? "Edit User" : "Add User"}
            </h3>

            {error && <p className="text-red-600 mb-2">{error}</p>}

            <input
              className="w-full border p-2 mb-2"
              placeholder="Full Name"
              value={form.fullName}
              onChange={(e) =>
                setForm({ ...form, fullName: e.target.value })
              }
            />

            <input
              className="w-full border p-2 mb-2"
              placeholder="Email"
              disabled={isEdit}
              value={form.email}
              onChange={(e) =>
                setForm({ ...form, email: e.target.value })
              }
            />

            {!isEdit && (
              <input
                type="password"
                className="w-full border p-2 mb-2"
                placeholder="Password"
                value={form.password}
                onChange={(e) =>
                  setForm({ ...form, password: e.target.value })
                }
              />
            )}

            <select
              className="w-full border p-2 mb-2"
              value={form.role}
              onChange={(e) =>
                setForm({ ...form, role: e.target.value })
              }
            >
              <option value="user">User</option>
              <option value="tenant_admin">Tenant Admin</option>
            </select>

            <label className="flex items-center gap-2 mb-4">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) =>
                  setForm({ ...form, isActive: e.target.checked })
                }
              />
              Active
            </label>

            <div className="flex justify-end gap-2">
              <button onClick={closeModal}>Cancel</button>
              <button
                onClick={handleSubmit}
                disabled={saving}
                className="bg-blue-600 text-white px-4 py-1 rounded"
              >
                {saving ? "Saving..." : isEdit ? "Update" : "Create"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}