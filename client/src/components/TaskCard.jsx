import { MessageSquare, User as UserIcon, Calendar } from "lucide-react";
import { formatDate, isOverdue, getInitials } from "../utils/helpers.js";

const PriorityBadge = ({ priority }) => {
  return <span className={`priority priority-${priority}`}>{priority}</span>;
};

const TaskCard = ({ task, commentCount, onClick }) => {
  const overdue = isOverdue(task.dueDate) && task.status !== "done";

  return (
    <div className="task-card" onClick={() => onClick(task)}>
      <div className="task-card-title-row">
        <h4 className="task-card-title">{task.title}</h4>
        <PriorityBadge priority={task.priority} />
      </div>

      {task.description && (
        <p className="task-card-desc">{task.description}</p>
      )}

      <div className="task-card-meta">
        {task.assignedTo ? (
          <span className="task-assignee" title={task.assignedTo.name}>
            <span className="mini-avatar">{getInitials(task.assignedTo.name)}</span>
            {task.assignedTo.name.split(" ")[0]}
          </span>
        ) : (
          <span className="task-assignee task-unassigned">
            <UserIcon size={14} /> Unassigned
          </span>
        )}

        {task.dueDate && (
          <span className={`task-due ${overdue ? "task-due-overdue" : ""}`}>
            <Calendar size={13} />
            {formatDate(task.dueDate)}
          </span>
        )}

        {commentCount > 0 && (
          <span className="task-comments">
            <MessageSquare size={13} />
            {commentCount}
          </span>
        )}
      </div>
    </div>
  );
};

export default TaskCard;
