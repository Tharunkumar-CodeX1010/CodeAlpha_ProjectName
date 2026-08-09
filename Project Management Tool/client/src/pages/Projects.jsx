import { useEffect, useState } from "react";
import { FolderKanban, Plus } from "lucide-react";
import projectService from "../services/projectService.js";
import { useToast } from "../context/ToastContext.jsx";
import { getErrorMessage } from "../utils/helpers.js";
import ProjectCard from "../components/ProjectCard.jsx";
import CreateProjectModal from "../components/CreateProjectModal.jsx";
import ConfirmDialog from "../components/ConfirmDialog.jsx";
import Spinner from "../components/Spinner.jsx";
import EmptyState from "../components/EmptyState.jsx";

const Projects = () => {
  const toast = useToast();

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [creating, setCreating] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const loadProjects = async () => {
    try {
      const data = await projectService.getProjects();
      setProjects(data);
    } catch (err) {
      setError(getErrorMessage(err, "Unable to load projects"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProjects();
  }, []);

  const handleCreateProject = async (payload) => {
    setCreating(true);
    try {
      await projectService.createProject(payload);
      toast("Project created successfully");
      setShowCreate(false);
      loadProjects();
    } catch (err) {
      toast(getErrorMessage(err, "Unable to create project"), "error");
    } finally {
      setCreating(false);
    }
  };

  const handleDeleteProject = async () => {
    if (!deleting) return;
    setDeleteLoading(true);
    try {
      await projectService.deleteProject(deleting._id);
      toast("Project deleted");
      setDeleting(null);
      loadProjects();
    } catch (err) {
      toast(getErrorMessage(err, "Unable to delete project"), "error");
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Projects</h1>
          <p className="page-sub">All your projects in one place.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowCreate(true)}>
          <Plus size={18} /> Create Project
        </button>
      </div>

      {loading ? (
        <Spinner label="Loading projects..." />
      ) : error ? (
        <div className="alert alert-error">{error}</div>
      ) : projects.length === 0 ? (
        <EmptyState
          icon={<FolderKanban size={32} />}
          title="No projects yet"
          description="Create your first project and start organizing your work."
          action={
            <button className="btn btn-primary" onClick={() => setShowCreate(true)}>
              <Plus size={16} /> Create Project
            </button>
          }
        />
      ) : (
        <div className="project-grid">
          {projects.map((p) => (
            <ProjectCard
              key={p._id}
              project={p}
              onDelete={setDeleting}
            />
          ))}
        </div>
      )}

      {showCreate && (
        <CreateProjectModal
          onClose={() => setShowCreate(false)}
          onSubmit={handleCreateProject}
          loading={creating}
        />
      )}

      {deleting && (
        <ConfirmDialog
          title="Delete this project?"
          message={`This will permanently delete "${deleting.name}" and all of its tasks and comments. This action cannot be undone.`}
          onConfirm={handleDeleteProject}
          onCancel={() => setDeleting(null)}
          loading={deleteLoading}
        />
      )}
    </div>
  );
};

export default Projects;
