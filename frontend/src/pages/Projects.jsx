import { useEffect, useState } from "react";
import {
  getProjects,
  createProject,
  updateProject,
  deleteProject
} from "../api/projects.api";
import Navbar from "../components/Navbar";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Projects() {
  const { user } = useAuth();

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  /* ===== MODAL STATE ===== */
  const [showModal, setShowModal] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [editProjectId, setEditProjectId] = useState(null);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  /* ===== FILTER STATE ===== */
  const [search, setSearch] = useState("");
  const [sortOrder, setSortOrder] = useState("newest");

  /* ================= LOAD PROJECTS ================= */
  useEffect(() => {
    if (user) loadProjects();
  }, [user]);

  const loadProjects = async () => {
    setLoading(true);
    try {
      const res = await getProjects();

      // ✅ ALWAYS normalize to array
      const projectList = Array.isArray(res?.data?.data?.projects)
        ? res.data.data.projects
        : [];

      setProjects(projectList);
    } catch (err) {
      console.error("Load projects error:", err);
      setProjects([]);
    } finally {
      setLoading(false);
    }
  };

  /* ================= CREATE ================= */
  const handleCreate = async () => {
    if (!name.trim()) return alert("Project name is required");

    try {
      await createProject({ name, description });
      closeModal();
      loadProjects();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to create project");
    }
  };

  /* ================= EDIT ================= */
  const openEdit = (project) => {
    setIsEdit(true);
    setEditProjectId(project.id);
    setName(project.name);
    setDescription(project.description || "");
    setShowModal(true);
  };

  const handleUpdate = async () => {
    if (!name.trim()) return alert("Project name is required");

    try {
      await updateProject(editProjectId, { name, description });
      closeModal();
      loadProjects();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to update project");
    }
  };

  /* ================= DELETE ================= */
  const handleDelete = async (projectId) => {
    if (!window.confirm("Delete this project?")) return;

    try {
      await deleteProject(projectId);
      loadProjects();
    } catch {
      alert("Failed to delete project");
    }
  };

  const closeModal = () => {
    setShowModal(false);
    setIsEdit(false);
    setEditProjectId(null);
    setName("");
    setDescription("");
  };

  /* ================= FILTER + SORT ================= */
  const filteredProjects = projects
    .filter((p) =>
      p.name?.toLowerCase().includes(search.toLowerCase())
    )
    .sort((a, b) =>
      sortOrder === "newest"
        ? new Date(b.created_at) - new Date(a.created_at)
        : new Date(a.created_at) - new Date(b.created_at)
    );

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />

      <div className="p-6 max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">Projects</h2>
          <button
            onClick={() => setShowModal(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded"
          >
            + New Project
          </button>
        </div>

        {/* FILTER BAR */}
        <div className="flex gap-4 mb-6">
          <input
            type="text"
            placeholder="Search projects..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="border px-3 py-2 rounded w-1/3"
          />

          <select
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
            className="border px-3 py-2 rounded"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
          </select>
        </div>

        {/* PROJECT LIST */}
        {loading ? (
          <p>Loading...</p>
        ) : filteredProjects.length === 0 ? (
          <p className="text-gray-500">No projects found</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {filteredProjects.map((project) => (
              <div key={project.id} className="bg-white p-4 rounded shadow">
                <h3 className="font-semibold text-lg">{project.name}</h3>
                <p className="text-gray-600 text-sm mt-1">
                  {project.description || "No description"}
                </p>

                <div className="flex gap-3 mt-4 text-sm">
                  <Link to={`/projects/${project.id}`} className="text-blue-600">
                    View
                  </Link>
                  <button
                    onClick={() => openEdit(project)}
                    className="text-blue-600"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(project.id)}
                    className="text-red-600"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* MODAL */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center">
          <div className="bg-white w-full max-w-md p-6 rounded shadow">
            <h3 className="text-xl font-semibold mb-4">
              {isEdit ? "Edit Project" : "Create Project"}
            </h3>

            <input
              type="text"
              placeholder="Project Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full border p-2 rounded mb-3"
            />

            <textarea
              placeholder="Description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full border p-2 rounded mb-3"
            />

            <div className="flex justify-end gap-2">
              <button onClick={closeModal} className="px-4 py-2 border rounded">
                Cancel
              </button>
              <button
                onClick={isEdit ? handleUpdate : handleCreate}
                className="px-4 py-2 bg-blue-600 text-white rounded"
              >
                {isEdit ? "Update" : "Create"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}