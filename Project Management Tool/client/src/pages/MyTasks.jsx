import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ListTodo, ChevronRight } from "lucide-react";
import taskService from "../services/taskService.js";
import { useToast } from "../context/ToastContext.jsx";
import { getErrorMessage, formatDate, isOverdue } from "../utils/helpers.js";
import Spinner from "../components/Spinner.jsx";
import EmptyState from "../components/EmptyState.jsx";

const MyTasks = () => {
  const navigate = useNavigate();
  const toast = useToast();

  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const data = await taskService.getMyTasks();
        setTasks(data);
      } catch (err) {
        setError(getErrorMessage(err, "Unable to load your tasks"));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleStatusChange = async (task, status) => {
    const previous = task.status;
    setTasks((prev) =>
      prev.map((t) => (t._id === task._id ? { ...t, status } : t))
    );
    try {
      const updated = await taskService.updateTask(task._id, { status });
      setTasks((prev) =>
        prev.map((t) => (t._id === updated._id ? updated : t))
      );
      toast("Status updated");
    } catch (err) {
      setTasks((prev) =>
        prev.map((t) => (t._id === task._id ? { ...t, status: previous } : t))
      );
      toast(getErrorMessage(err, "Unable to update status"), "error");
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>My Tasks</h1>
          <p className="page-sub">Tasks assigned to you.</p>
        </div>
      </div>

      {loading ? (
        <Spinner label="Loading your tasks..." />
      ) : error ? (
        <div className="alert alert-error">{error}</div>
      ) : tasks.length === 0 ? (
        <EmptyState
          icon={<ListTodo size={32} />}
          title="No tasks assigned to you"
          description="When someone assigns you a task, it will show up here."
        />
      ) : (
        <div className="my-tasks-list">
          {tasks.map((task) => {
            const overdue = isOverdue(task.dueDate) && task.status !== "done";
            return (
              <div className="my-task-row" key={task._id}>
                <div className="my-task-info">
                  <h3>{task.title}</h3>
                  <p>
                    {task.project?.name}
                    {task.dueDate && (
                      <>
                        {" · "}
                        <span className={overdue ? "text-danger" : ""}>
                          Due {formatDate(task.dueDate)}
                        </span>
                      </>
                    )}
                  </p>
                  <span className={`priority priority-${task.priority}`}>
                    {task.priority}
                  </span>
                </div>
                <div className="my-task-actions">
                  <select
                    className="status-select"
                    value={task.status}
                    onChange={(e) => handleStatusChange(task, e.target.value)}
                  >
                    <option value="todo">To Do</option>
                    <option value="in_progress">In Progress</option>
                    <option value="done">Done</option>
                  </select>
                  <button
                    className="btn btn-secondary btn-sm"
                    onClick={() => navigate(`/projects/${task.project?._id}`)}
                  >
                    Open Project <ChevronRight size={15} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MyTasks;
