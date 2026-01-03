import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";
import { getMyTasks } from "../api/tasks.api";

export default function Dashboard() {
  const { user } = useAuth();

  const [stats, setStats] = useState({
    totalProjects: 0,
    totalTasks: 0,
    completedTasks: 0,
    pendingTasks: 0
  });

  const [recentProjects, setRecentProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  /* ================= LOAD DASHBOARD ================= */
  useEffect(() => {
    if (!user) return;

    if (user.role === "super_admin") {
      setLoading(false);
      return;
    }

    loadDashboard();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  const loadDashboard = async () => {
    try {
      setLoading(true);

      /* ===== DASHBOARD SUMMARY ===== */
      const summaryRes = await api.get("/dashboard/summary");
      const summary = summaryRes.data?.data || {};

      setStats({
        totalProjects: summary.totalProjects || 0,
        totalTasks: summary.totalTasks || 0,
        completedTasks: summary.completedTasks || 0,
        pendingTasks: summary.pendingTasks || 0
      });

      /* ===== RECENT PROJECTS ===== */
      const projectsRes = await api.get("/dashboard/recent-projects");
      setRecentProjects(projectsRes.data?.data || []);

      /* ===== MY TASKS ✅ FINAL FIX ===== */
      const tasksRes = await getMyTasks();
      setTasks(tasksRes.data?.data?.tasks || []);
    } catch (err) {
      console.error("Dashboard load error:", err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading dashboard...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />

      <div className="p-6 max-w-6xl mx-auto">
        <h2 className="text-2xl font-bold mb-6">
          Welcome, {user?.full_name}
        </h2>

        {/* ===== STATS ===== */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-10">
          <StatCard title="Projects" value={stats.totalProjects} />
          <StatCard title="Total Tasks" value={stats.totalTasks} />
          <StatCard title="Completed Tasks" value={stats.completedTasks} />
          <StatCard title="Pending Tasks" value={stats.pendingTasks} />
        </div>

        {/* ===== RECENT PROJECTS ===== */}
        <section className="mb-10">
          <h3 className="text-xl font-semibold mb-3">Recent Projects</h3>

          {recentProjects.length === 0 ? (
            <p className="text-gray-500">No projects found</p>
          ) : (
            <div className="bg-white rounded shadow divide-y">
              {recentProjects.map((p) => (
                <div
                  key={p.id}
                  className="p-4 flex justify-between items-center"
                >
                  <span className="font-medium">{p.name}</span>
                  <Link
                    to={`/projects/${p.id}`}
                    className="text-blue-600 hover:underline"
                  >
                    View
                  </Link>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* ===== MY TASKS ===== */}
        <section>
          <h3 className="text-xl font-semibold mb-3">My Tasks</h3>

          {tasks.length === 0 ? (
            <p className="text-gray-500">No tasks found</p>
          ) : (
            <div className="bg-white rounded shadow divide-y">
              {tasks.map((t) => (
                <div
                  key={t.id}
                  className="p-4 grid grid-cols-4 text-sm items-center"
                >
                  <span className="font-medium">{t.title}</span>
                  <span className="capitalize">{t.status}</span>
                  <span>{t.project_name}</span>
                  <Link
                    to={`/projects/${t.project_id}`}
                    className="text-blue-600 hover:underline"
                  >
                    View
                  </Link>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function StatCard({ title, value }) {
  return (
    <div className="bg-white p-4 rounded shadow text-center">
      <h3 className="text-gray-500">{title}</h3>
      <p className="text-2xl font-bold">{value}</p>
    </div>
  );
}