import { Plus } from "lucide-react";
import TaskCard from "./TaskCard.jsx";

const COLUMNS = [
  { key: "todo", label: "To Do", dot: "dot-todo" },
  { key: "in_progress", label: "In Progress", dot: "dot-progress" },
  { key: "done", label: "Done", dot: "dot-done" },
];

const Board = ({
  tasks,
  commentCounts,
  onTaskClick,
  onAddTask,
  canManage,
}) => {
  return (
    <div className="board">
      {COLUMNS.map((col) => {
        const colTasks = tasks.filter((t) => t.status === col.key);
        return (
          <div className="board-column" key={col.key}>
            <div className="board-column-header">
              <div className="column-title">
                <span className={`col-dot ${col.dot}`} />
                <h3>{col.label}</h3>
                <span className="column-count">{colTasks.length}</span>
              </div>
              {col.key === "todo" && canManage && (
                <button
                  className="icon-btn btn-add-task"
                  onClick={onAddTask}
                  aria-label="Add task"
                  title="Add task"
                >
                  <Plus size={18} />
                </button>
              )}
            </div>
            <div className="board-column-body">
              {colTasks.length === 0 ? (
                <div className="column-empty">
                  {col.key === "todo" ? "No tasks yet" : "Nothing here"}
                </div>
              ) : (
                colTasks.map((task) => (
                  <TaskCard
                    key={task._id}
                    task={task}
                    commentCount={commentCounts[task._id] || 0}
                    onClick={onTaskClick}
                  />
                ))
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default Board;
