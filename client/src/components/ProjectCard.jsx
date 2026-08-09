import { useNavigate } from "react-router-dom";
import { FolderKanban, ListTodo as ListTodoIcon } from "lucide-react";

const ProjectCard = ({ project, onDelete }) => {
  const navigate = useNavigate();
  const { stats } = project;

  return (
    <div className="project-card">
      <div className="project-card-top">
        <div className="project-card-icon">
          <FolderKanban size={22} />
        </div>
        <div className="project-card-title">
          <h3>{project.name}</h3>
          {project.owner && (
            <span className="project-owner">
              by {project.owner.name}
            </span>
          )}
        </div>
      </div>

      <p className="project-card-desc">
        {project.description || "No description provided."}
      </p>

      <div className="project-card-stats">
        <span className="task-count">
          <ListTodoIcon /> {stats?.total || 0} tasks
        </span>
      </div>

      <div className="progress-row">
        <div className="progress-track">
          <div
            className="progress-fill"
            style={{ width: `${stats?.progress || 0}%` }}
          />
        </div>
        <span className="progress-label">{stats?.progress || 0}%</span>
      </div>

      <div className="project-card-actions">
        <button className="btn btn-primary btn-sm" onClick={() => navigate(`/projects/${project._id}`)}>
          Open Project
        </button>
        <button
          className="btn btn-ghost btn-sm"
          onClick={() => onDelete(project)}
        >
          Delete
        </button>
      </div>
    </div>
  );
};

export default ProjectCard;
