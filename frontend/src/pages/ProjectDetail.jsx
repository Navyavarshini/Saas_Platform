import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import api from "../api/axios";

export default function ProjectDetail() {
  const { projectId } = useParams();

  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  /* ===== FILTER STATE (ADDED) ===== */
  const [searchText, setSearchText] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("");

  /* ===== MODAL STATE ===== */
  const [showModal, setShowModal] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [editTaskId, setEditTaskId] = useState(null);

  /* ===== FORM STATE ===== */
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("medium");
  const [dueDate, setDueDate] = useState("");

  /* ================= LOAD DATA ================= */
  useEffect(() => {
    if (projectId) loadData();
  }, [projectId]);

  const loadData = async () => {
    try {
      setLoading(true);

      const [projectRes, tasksRes] = await Promise.all([
        api.get(`/projects/${projectId}`),
        api.get(`/projects/${projectId}/tasks`)
      ]);

      setProject(projectRes.data.data);
      setTasks(tasksRes.data?.data?.tasks || []);
    } catch (err) {
      console.error(err);
      setError("Failed to load project");
    } finally {
      setLoading(false);
    }
  };

  /* ===== FILTER LOGIC (ADDED) ===== */
  const filteredTasks = tasks.filter(task => {
    const matchesSearch =
      task.title.toLowerCase().includes(searchText.toLowerCase());

    const matchesStatus =
      !statusFilter || task.status === statusFilter;

    const matchesPriority =
      !priorityFilter || task.priority === priorityFilter;

    return matchesSearch && matchesStatus && matchesPriority;
  });

  /* ================= CREATE TASK ================= */
  const createTask = async () => {
    if (!title.trim()) return alert("Title required");

    await api.post(`/projects/${projectId}/tasks`, {
      title: title.trim(),
      description: description || null,
      priority,
      dueDate: dueDate || null
    });

    closeModal();
    loadData();
  };

  /* ================= EDIT TASK ================= */
  const openEdit = (task) => {
    setIsEdit(true);
    setEditTaskId(task.id);
    setTitle(task.title);
    setDescription(task.description || "");
    setPriority(task.priority || "medium");
    setDueDate(task.due_date ? task.due_date.substring(0, 10) : "");
    setShowModal(true);
  };

  const updateTask = async () => {
    await api.patch(`/projects/${projectId}/tasks/${editTaskId}`, {
      title: title.trim(),
      description: description || null,
      priority: priority || "medium",
      dueDate: dueDate || null
    });

    closeModal();
    loadData();
  };

  /* ================= STATUS UPDATE ================= */
  const updateStatus = async (taskId, status) => {
    setTasks(prev =>
      prev.map(t => (t.id === taskId ? { ...t, status } : t))
    );

    try {
      await api.patch(`/tasks/${taskId}/status`, { status });
    } catch {
      loadData();
    }
  };

  /* ================= DELETE TASK ================= */
  const deleteTask = async (taskId) => {
    if (!window.confirm("Delete task?")) return;

    await api.patch(`/projects/${projectId}/tasks/${taskId}/delete`);
    loadData();
  };

  /* ================= MODAL HELPERS ================= */
  const openCreate = () => {
    setIsEdit(false);
    resetForm();
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    resetForm();
  };

  const resetForm = () => {
    setTitle("");
    setDescription("");
    setPriority("medium");
    setDueDate("");
    setEditTaskId(null);
  };

  if (loading) return <p className="mt-20 text-center">Loading…</p>;
  if (error) return <p className="mt-20 text-center text-red-600">{error}</p>;

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />

      <div className="max-w-4xl mx-auto p-6">
        <h1 className="text-3xl font-bold mb-4">{project.name}</h1>

        {/* ===== FILTER UI (ADDED) ===== */}
        <div className="flex gap-3 mb-4">
          <input
            type="text"
            placeholder="Search by title"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            className="border px-3 py-2 rounded w-full"
          />

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="border px-3 py-2 rounded"
          >
            <option value="">All Status</option>
            <option value="todo">Todo</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>

          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="border px-3 py-2 rounded"
          >
            <option value="">All Priority</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>

        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-semibold">Tasks</h3>
          <button
            onClick={openCreate}
            className="bg-blue-600 text-white px-4 py-2 rounded"
          >
            + New Task
          </button>
        </div>

        {filteredTasks.length === 0 ? (
          <p className="text-gray-500">No tasks found</p>
        ) : (
          filteredTasks.map(task => (
            <div key={task.id} className="bg-white p-4 mb-3 rounded shadow">
              <p className="font-semibold">{task.title}</p>

              {task.description && (
                <p className="text-sm text-gray-600">{task.description}</p>
              )}

              <div className="flex gap-4 text-sm mt-2 items-center">
                <span>Priority: {task.priority}</span>

                <select
                  value={task.status}
                  onChange={(e) =>
                    updateStatus(task.id, e.target.value)
                  }
                  className="border px-2 py-1 rounded"
                >
                  <option value="todo">Todo</option>
                  <option value="in_progress">In Progress</option>
                  <option value="completed">Completed</option>
                </select>
              </div>

              {task.due_date && (
                <p className="text-xs text-gray-400 mt-1">
                  Due: {task.due_date.substring(0, 10)}
                </p>
              )}

              <div className="flex gap-4 mt-3 text-sm">
                <button
                  onClick={() => openEdit(task)}
                  className="text-blue-600"
                >
                  Edit
                </button>
                <button
                  onClick={() => deleteTask(task.id)}
                  className="text-red-600"
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* ================= MODAL ================= */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center">
          <div className="bg-white p-6 rounded w-96">
            <h3 className="text-lg font-semibold mb-4">
              {isEdit ? "Edit Task" : "New Task"}
            </h3>

            <input
              className="w-full border p-2 mb-2"
              placeholder="Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />

            <textarea
              className="w-full border p-2 mb-2"
              placeholder="Description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />

            <select
              className="w-full border p-2 mb-2"
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>

            <input
              type="date"
              className="w-full border p-2 mb-4"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />

            <div className="flex justify-end gap-2">
              <button onClick={closeModal}>Cancel</button>
              <button
                onClick={isEdit ? updateTask : createTask}
                className="bg-blue-600 text-white px-4 py-1 rounded"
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