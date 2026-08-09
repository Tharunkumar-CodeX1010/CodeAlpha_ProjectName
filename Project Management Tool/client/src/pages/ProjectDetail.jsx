import { useCallback, useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Plus,
  Search,
  FolderKanban,
  Users,
} from "lucide-react";
import projectService from "../services/projectService.js";
import taskService from "../services/taskService.js";
import commentService from "../services/commentService.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { useDebounce } from "../hooks/index.js";
import { getErrorMessage } from "../utils/helpers.js";
import Board from "../components/Board.jsx";
import TaskModal from "../components/TaskModal.jsx";
import TaskDetails from "../components/TaskDetails.jsx";
import ConfirmDialog from "../components/ConfirmDialog.jsx";
import MembersModal from "../components/MembersModal.jsx";
import Spinner from "../components/Spinner.jsx";
import EmptyState from "../components/EmptyState.jsx";

const ProjectDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const toast = useToast();

  const [data, setData] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [commentCounts, setCommentCounts] = useState({});

  const [showCreate, setShowCreate] = useState(false);
  const [creating, setCreating] = useState(false);
  const [showMembers, setShowMembers] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [editing, setEditing] = useState(false);
  const [deletingTask, setDeletingTask] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const [selectedTask, setSelectedTask] = useState(null);
  const [comments, setComments] = useState([]);
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [statusChanging, setStatusChanging] = useState(false);

  const [search, setSearch] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const debouncedSearch = useDebounce(search, 250);

  const loadData = useCallback(async () => {
    try {
      const result = await projectService.getProject(id);
      setData(result);
      setTasks(result.tasks);
    } catch (err) {
      setError(getErrorMessage(err, "Unable to load project"));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    const loadUsers = async () => {
      try {
        const result = await projectService.getUsers();
        setUsers(result);
      } catch (err) {
        setUsers([]);
      }
    };
    loadUsers();
  }, []);

  const loadCommentCounts = useCallback(async (taskList) => {
    const counts = {};
    await Promise.all(
      taskList.map(async (task) => {
        try {
          const res = await commentService.getComments(task._id);
          counts[task._id] = res.length;
        } catch {
          counts[task._id] = 0;
        }
      })
    );
    setCommentCounts(counts);
  }, []);

  useEffect(() => {
    if (tasks.length > 0) {
      loadCommentCounts(tasks);
    } else {
      setCommentCounts({});
    }
  }, [tasks, loadCommentCounts]);

  const filteredTasks = tasks.filter((t) => {
    const matchesSearch =
      !debouncedSearch ||
      t.title.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
      (t.description || "").toLowerCase().includes(debouncedSearch.toLowerCase());
    const matchesPriority =
      priorityFilter === "all" || t.priority === priorityFilter;
    const matchesStatus = statusFilter === "all" || t.status === statusFilter;
    return matchesSearch && matchesPriority && matchesStatus;
  });

  const handleCreateTask = async (payload) => {
    setCreating(true);
    try {
      const task = await taskService.createTask(id, payload);
      setTasks((prev) => [task, ...prev]);
      setShowCreate(false);
      toast("Task created successfully");
    } catch (err) {
      toast(getErrorMessage(err, "Unable to create task"), "error");
    } finally {
      setCreating(false);
    }
  };

  const handleEditTask = async (payload) => {
    setEditing(true);
    try {
      const updated = await taskService.updateTask(editingTask._id, payload);
      setTasks((prev) =>
        prev.map((t) => (t._id === updated._id ? updated : t))
      );
      if (selectedTask?._id === updated._id) {
        setSelectedTask(updated);
      }
      setEditingTask(null);
      toast("Task updated successfully");
    } catch (err) {
      toast(getErrorMessage(err, "Unable to update task"), "error");
    } finally {
      setEditing(false);
    }
  };

  const handleDeleteTask = async () => {
    if (!deletingTask) return;
    setDeleteLoading(true);
    try {
      await taskService.deleteTask(deletingTask._id);
      setTasks((prev) => prev.filter((t) => t._id !== deletingTask._id));
      setSelectedTask(null);
      setDeletingTask(null);
      toast("Task deleted");
    } catch (err) {
      toast(getErrorMessage(err, "Unable to delete task"), "error");
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleStatusChange = async (status) => {
    if (!selectedTask) return;
    const previous = selectedTask.status;
    setSelectedTask({ ...selectedTask, status });
    setTasks((prev) =>
      prev.map((t) => (t._id === selectedTask._id ? { ...t, status } : t))
    );
    setStatusChanging(true);
    try {
      const updated = await taskService.updateTask(selectedTask._id, { status });
      setSelectedTask((prev) =>
        prev?._id === updated._id ? updated : prev
      );
      setTasks((prev) =>
        prev.map((t) => (t._id === updated._id ? updated : t))
      );
      toast("Status updated");
    } catch (err) {
      setSelectedTask((prev) =>
        prev ? { ...prev, status: previous } : prev
      );
      setTasks((prev) =>
        prev.map((t) =>
          t._id === selectedTask._id ? { ...t, status: previous } : t
        )
      );
      toast(getErrorMessage(err, "Unable to update status"), "error");
    } finally {
      setStatusChanging(false);
    }
  };

  const openTask = async (task) => {
    setSelectedTask(task);
    setCommentsLoading(true);
    setComments([]);
    try {
      const res = await commentService.getComments(task._id);
      setComments(res);
    } catch (err) {
      setComments([]);
    } finally {
      setCommentsLoading(false);
    }
  };

  const handleAddComment = async (text) => {
    if (!selectedTask) return;
    try {
      const comment = await commentService.createComment(selectedTask._id, text);
      setComments((prev) => [...prev, comment]);
      setCommentCounts((prev) => ({
        ...prev,
        [selectedTask._id]: (prev[selectedTask._id] || 0) + 1,
      }));
      toast("Comment added");
    } catch (err) {
      toast(getErrorMessage(err, "Unable to add comment"), "error");
      throw err;
    }
  };

  const handleDeleteComment = async (commentId) => {
    try {
      await commentService.deleteComment(commentId);
      setComments((prev) => prev.filter((c) => c._id !== commentId));
      if (selectedTask) {
        setCommentCounts((prev) => ({
          ...prev,
          [selectedTask._id]: Math.max((prev[selectedTask._id] || 1) - 1, 0),
        }));
      }
      toast("Comment deleted");
    } catch (err) {
      toast(getErrorMessage(err, "Unable to delete comment"), "error");
    }
  };

  const handleAddMember = async (userId) => {
    try {
      const members = await projectService.addMember(id, userId);
      setData((prev) => ({ ...prev, project: { ...prev.project, members } }));
      toast("Member added");
    } catch (err) {
      toast(getErrorMessage(err, "Unable to add member"), "error");
      throw err;
    }
  };

  const handleRemoveMember = async (userId) => {
    try {
      const members = await projectService.removeMember(id, userId);
      setData((prev) => ({ ...prev, project: { ...prev.project, members } }));
      toast("Member removed");
    } catch (err) {
      toast(getErrorMessage(err, "Unable to remove member"), "error");
      throw err;
    }
  };

  if (loading) {
    return (
      <div className="page">
        <Spinner label="Loading project..." />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="page">
        <EmptyState
          icon={<FolderKanban size={32} />}
          title="Project not found"
          description={error || "This project may have been deleted."}
          action={
            <button className="btn btn-primary" onClick={() => navigate("/projects")}>
              <ArrowLeft size={16} /> Back to Projects
            </button>
          }
        />
      </div>
    );
  }

  const { project, stats } = data;

  return (
    <div className="page">
      <div className="page-header">
        <button className="btn-link back-link" onClick={() => navigate("/projects")}>
          <ArrowLeft size={16} /> Back to Projects
        </button>
        <div className="project-heading">
          <h1>{project.name}</h1>
          <p className="page-sub">
            {project.description || "No description provided."}
          </p>
          <div className="project-meta">
            <span className="meta-chip">
              <Users size={14} /> {project.owner?.name}
            </span>
            <span className="meta-chip">{stats.total} total tasks</span>
            <span className="meta-chip">{stats.progress}% complete</span>
          </div>
        </div>
        <div className="page-actions">
          <button className="btn btn-secondary" onClick={() => setShowMembers(true)}>
            <Users size={18} /> Members (
            {new Set([project.owner._id, ...project.members.map((m) => m._id)]).size})
          </button>
          <button className="btn btn-primary" onClick={() => setShowCreate(true)}>
            <Plus size={18} /> Add Task
          </button>
        </div>
      </div>

      <div className="board-toolbar">
        <div className="search-box">
          <Search size={16} />
          <input
            type="text"
            placeholder="Search tasks..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="toolbar-filters">
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            aria-label="Filter by priority"
          >
            <option value="all">All priorities</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by status"
          >
            <option value="all">All statuses</option>
            <option value="todo">To Do</option>
            <option value="in_progress">In Progress</option>
            <option value="done">Done</option>
          </select>
        </div>
      </div>

      {tasks.length === 0 ? (
        <EmptyState
          icon={<FolderKanban size={32} />}
          title="No tasks yet"
          description="Add your first task to get started."
          action={
            <button className="btn btn-primary" onClick={() => setShowCreate(true)}>
              <Plus size={16} /> Add Task
            </button>
          }
        />
      ) : filteredTasks.length === 0 ? (
        <EmptyState
          icon={<Search size={32} />}
          title="No matching tasks"
          description="Try adjusting your search or filters."
        />
      ) : (
        <Board
          tasks={filteredTasks}
          commentCounts={commentCounts}
          onTaskClick={openTask}
          onAddTask={() => setShowCreate(true)}
          canManage={true}
        />
      )}

      {showMembers && (
        <MembersModal
          project={project}
          allUsers={users}
          currentUserId={user?._id}
          onClose={() => setShowMembers(false)}
          onAdd={handleAddMember}
          onRemove={handleRemoveMember}
        />
      )}

      {showCreate && (
        <TaskModal
          title="Create Task"
          members={users}
          onClose={() => setShowCreate(false)}
          onSubmit={handleCreateTask}
          submitLabel="Create Task"
          loading={creating}
        />
      )}

      {editingTask && (
        <TaskModal
          title="Edit Task"
          task={editingTask}
          members={users}
          onClose={() => setEditingTask(null)}
          onSubmit={handleEditTask}
          submitLabel="Save Changes"
          loading={editing}
        />
      )}

      {selectedTask && (
        <TaskDetails
          task={selectedTask}
          comments={comments}
          commentsLoading={commentsLoading}
          currentUserId={user?._id}
          onClose={() => setSelectedTask(null)}
          onEdit={() => {
            const current = selectedTask;
            setSelectedTask(null);
            setEditingTask(current);
          }}
          onDelete={() => {
            setSelectedTask(null);
            setDeletingTask(selectedTask);
          }}
          onStatusChange={handleStatusChange}
          onAddComment={handleAddComment}
          onDeleteComment={handleDeleteComment}
          statusChanging={statusChanging}
        />
      )}

      {deletingTask && (
        <ConfirmDialog
          title="Delete this task?"
          message={`This will permanently delete "${deletingTask.title}" and its comments. This action cannot be undone.`}
          onConfirm={handleDeleteTask}
          onCancel={() => setDeletingTask(null)}
          loading={deleteLoading}
        />
      )}
    </div>
  );
};

export default ProjectDetail;
