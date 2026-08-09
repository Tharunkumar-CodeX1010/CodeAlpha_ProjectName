import Modal from "./Modal.jsx";
import CommentSection from "./CommentSection.jsx";
import {
  User as UserIcon,
  Calendar,
  Flag,
  Pencil,
  Trash2,
} from "lucide-react";
import { formatDate, getInitials, isOverdue } from "../utils/helpers.js";

const STATUS_OPTIONS = [
  { key: "todo", label: "To Do" },
  { key: "in_progress", label: "In Progress" },
  { key: "done", label: "Done" },
];

const TaskDetails = ({
  task,
  comments,
  commentsLoading,
  currentUserId,
  onClose,
  onEdit,
  onDelete,
  onStatusChange,
  onAddComment,
  onDeleteComment,
  statusChanging,
}) => {
  const overdue = isOverdue(task.dueDate) && task.status !== "done";

  return (
    <Modal title="Task Details" onClose={onClose} size="lg">
      <div className="task-details">
        <h3 className="task-detail-title">{task.title}</h3>

        {task.description ? (
          <p className="task-detail-desc">{task.description}</p>
        ) : (
          <p className="task-detail-desc task-detail-muted">No description.</p>
        )}

        <div className="task-detail-grid">
          <div className="detail-item">
            <span className="detail-label">Priority</span>
            <span className={`priority priority-${task.priority}`}>
              <Flag size={13} /> {task.priority}
            </span>
          </div>

          <div className="detail-item">
            <span className="detail-label">Status</span>
            <select
              className="status-select"
              value={task.status}
              onChange={(e) => onStatusChange(e.target.value)}
              disabled={statusChanging}
            >
              {STATUS_OPTIONS.map((s) => (
                <option key={s.key} value={s.key}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>

          <div className="detail-item">
            <span className="detail-label">Assigned To</span>
            {task.assignedTo ? (
              <span className="detail-assignee">
                <span className="avatar avatar-sm">
                  {getInitials(task.assignedTo.name)}
                </span>
                {task.assignedTo.name}
              </span>
            ) : (
              <span className="detail-muted">
                <UserIcon size={14} /> Unassigned
              </span>
            )}
          </div>

          <div className="detail-item">
            <span className="detail-label">Due Date</span>
            {task.dueDate ? (
              <span className={`detail-muted ${overdue ? "text-danger" : ""}`}>
                <Calendar size={14} /> {formatDate(task.dueDate)}
                {overdue && " (overdue)"}
              </span>
            ) : (
              <span className="detail-muted">No due date</span>
            )}
          </div>
        </div>

        <div className="task-detail-actions">
          <button className="btn btn-secondary btn-sm" onClick={onEdit}>
            <Pencil size={15} /> Edit
          </button>
          <button className="btn btn-danger-outline btn-sm" onClick={onDelete}>
            <Trash2 size={15} /> Delete
          </button>
        </div>
      </div>

      <div className="task-details-divider" />

      <CommentSection
        comments={comments}
        currentUserId={currentUserId}
        onAdd={onAddComment}
        onDelete={onDeleteComment}
        loading={commentsLoading}
      />
    </Modal>
  );
};

export default TaskDetails;
