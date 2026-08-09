import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FolderKanban,
  ListTodo,
  TrendingUp,
  CheckCircle2,
  Plus,
  ChevronRight,
  FolderPlus,
  ArrowRight,
} from "lucide-react";
import taskService from "../services/taskService.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { getGreeting, formatDate, getInitials, getErrorMessage } from "../utils/helpers.js";
import CreateProjectModal from "../components/CreateProjectModal.jsx";
import projectService from "../services/projectService.js";
import Spinner from "../components/Spinner.jsx";
import EmptyState from "../components/EmptyState.jsx";

const Dashboard = () => {
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [creating, setCreating] = useState(false);

  const loadStats = async () => {
    try {
      const data = await taskService.getDashboard();
      setStats(data);
    } catch (err) {
      setError(getErrorMessage(err, "Unable to load dashboard"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStats();
  }, []);

  const handleCreateProject = async (payload) => {
    setCreating(true);
    try {
      await projectService.createProject(payload);
      toast("Project created successfully");
      setShowCreate(false);
      loadStats();
    } catch (err) {
      toast(getErrorMessage(err, "Unable to create project"), "error");
    } finally {
      setCreating(false);
    }
  };

  const statCards = [
    {
      label: "Projects",
      value: stats?.totalProjects ?? 0,
      icon: FolderKanban,
      tone: "indigo",
    },
    {
      label: "Tasks",
      value: stats?.totalTasks ?? 0,
      icon: ListTodo,
      tone: "blue",
    },
    {
      label: "In Progress",
      value: stats?.inProgress ?? 0,
      icon: TrendingUp,
      tone: "amber",
    },
    {
      label: "Completed",
      value: stats?.done ?? 0,
      icon: CheckCircle2,
      tone: "green",
    },
  ];

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>
            {getGreeting()}, {user?.name?.split(" ")[0]} <span className="wave">👋</span>
          </h1>
          <p className="page-sub">Here's what's happening with your projects.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowCreate(true)}>
          <FolderPlus size={18} /> New Project
        </button>
      </div>

      {loading ? (
        <Spinner label="Loading dashboard..." />
      ) : error ? (
        <div className="alert alert-error">{error}</div>
      ) : (
        <>
          <div className="stat-grid">
            {statCards.map((s) => (
              <div className={`stat-card stat-${s.tone}`} key={s.label}>
                <div className="stat-icon">
                  <s.icon size={22} />
                </div>
                <div className="stat-info">
                  <span className="stat-value">{s.value}</span>
                  <span className="stat-label">{s.label}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="dash-sections">
            <div className="dash-section">
              <div className="section-header">
                <h2>Recent Projects</h2>
                <button className="btn-link" onClick={() => navigate("/projects")}>
                  View all <ChevronRight size={16} />
                </button>
              </div>

              {stats.recentProjects.length === 0 ? (
                <EmptyState
                  icon={<FolderKanban size={28} />}
                  title="No projects yet"
                  description="Create your first project and start organizing your work."
                  action={
                    <button className="btn btn-primary" onClick={() => setShowCreate(true)}>
                      <Plus size={16} /> Create Project
                    </button>
                  }
                />
              ) : (
                <div className="recent-list">
                  {stats.recentProjects.map((p) => (
                    <button
                      key={p._id}
                      className="recent-item"
                      onClick={() => navigate(`/projects/${p._id}`)}
                    >
                      <span className="recent-item-icon">
                        <FolderKanban size={18} />
                      </span>
                      <span className="recent-item-main">
                        <span className="recent-item-title">{p.name}</span>
                        <span className="recent-item-sub">
                          {p.owner?.name} · {formatDate(p.createdAt)}
                        </span>
                      </span>
                      <ChevronRight size={18} className="recent-item-arrow" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="dash-section">
              <div className="section-header">
                <h2>Recent Tasks</h2>
              </div>

              {stats.recentTasks.length === 0 ? (
                <EmptyState
                  icon={<ListTodo size={28} />}
                  title="No tasks yet"
                  description="Add tasks to your projects to see them here."
                />
              ) : (
                <div className="recent-list">
                  {stats.recentTasks.map((t) => (
                    <div className="recent-item recent-item-static" key={t._id}>
                      <span className="mini-avatar">{getInitials(t.assignedTo?.name)}</span>
                      <span className="recent-item-main">
                        <span className="recent-item-title">{t.title}</span>
                        <span className="recent-item-sub">
                          {t.project?.name} ·{" "}
                          <span className={`priority priority-${t.priority}`}>
                            {t.priority}
                          </span>
                        </span>
                      </span>
                      <span className={`status-pill status-${t.status}`}>{t.status.replace("_", " ")}</span>
                    </div>
                  ))}
                </div>
              )}

              {stats.recentTasks.length > 0 && (
                <button
                  className="btn-link"
                  onClick={() => navigate("/my-tasks")}
                >
                  View my tasks <ArrowRight size={16} />
                </button>
              )}
            </div>
          </div>
        </>
      )}

      {showCreate && (
        <CreateProjectModal
          onClose={() => setShowCreate(false)}
          onSubmit={handleCreateProject}
          loading={creating}
        />
      )}
    </div>
  );
};

export default Dashboard;
