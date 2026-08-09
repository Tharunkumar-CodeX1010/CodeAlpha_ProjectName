import Task from "../models/Task.js";
import Project from "../models/Project.js";

const isMemberOfProject = (project, userId) => {
  const isOwner = project.owner.toString() === userId.toString();
  const isMember = project.members.some(
    (m) => m.toString() === userId.toString()
  );
  return isOwner || isMember;
};

const canAccessTask = (project, task, userId) => {
  const isAssignee =
    task.assignedTo && task.assignedTo.toString() === userId.toString();
  return isMemberOfProject(project, userId) || isAssignee;
};

export const getTasks = async (req, res) => {
  try {
    const tasks = await Task.find({ project: req.params.projectId })
      .populate("assignedTo", "name email")
      .sort({ createdAt: -1 });
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: "Unable to load tasks" });
  }
};

export const createTask = async (req, res) => {
  try {
    const { title, description, priority, assignedTo, dueDate, status } =
      req.body;

    if (!title) {
      return res.status(400).json({ message: "Task title is required" });
    }

    const task = await Task.create({
      title,
      description,
      priority: priority || "medium",
      assignedTo: assignedTo || null,
      dueDate: dueDate || null,
      status: status || "todo",
      project: req.params.projectId,
    });

    const populated = await task.populate("assignedTo", "name email");
    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: "Unable to create task. Please try again." });
  }
};

export const updateTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    const project = await Project.findById(task.project);
    if (!canAccessTask(project, task, req.user._id)) {
      return res
        .status(403)
        .json({ message: "You do not have access to this task" });
    }

    const { title, description, priority, assignedTo, dueDate, status } =
      req.body;

    task.title = title !== undefined ? title : task.title;
    task.description =
      description !== undefined ? description : task.description;
    task.priority = priority !== undefined ? priority : task.priority;
    task.assignedTo =
      assignedTo !== undefined ? assignedTo || null : task.assignedTo;
    task.dueDate = dueDate !== undefined ? dueDate || null : task.dueDate;
    task.status = status !== undefined ? status : task.status;

    await task.save();
    const populated = await task.populate("assignedTo", "name email");
    res.json(populated);
  } catch (error) {
    res.status(500).json({ message: "Unable to update task" });
  }
};

export const deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    const project = await Project.findById(task.project);
    if (!canAccessTask(project, task, req.user._id)) {
      return res
        .status(403)
        .json({ message: "You do not have access to this task" });
    }

    await task.deleteOne();
    res.json({ message: "Task deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Unable to delete task" });
  }
};

export const getMyTasks = async (req, res) => {
  try {
    const tasks = await Task.find({ assignedTo: req.user._id })
      .populate("assignedTo", "name email")
      .populate("project", "name")
      .sort({ createdAt: -1 });

    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: "Unable to load your tasks" });
  }
};

export const getDashboardStats = async (req, res) => {
  try {
    const projectIds = (
      await Project.find({
        $or: [{ owner: req.user._id }, { members: req.user._id }],
      }).select("_id")
    ).map((p) => p._id);

    const [totalProjects, totalTasks, inProgress, done, recentProjects, recentTasks] =
      await Promise.all([
        Project.countDocuments({
          $or: [{ owner: req.user._id }, { members: req.user._id }],
        }),
        Task.countDocuments({ project: { $in: projectIds } }),
        Task.countDocuments({ project: { $in: projectIds }, status: "in_progress" }),
        Task.countDocuments({ project: { $in: projectIds }, status: "done" }),
        Project.find({
          $or: [{ owner: req.user._id }, { members: req.user._id }],
        })
          .populate("owner", "name email")
          .sort({ createdAt: -1 })
          .limit(4),
        Task.find({ project: { $in: projectIds } })
          .populate("assignedTo", "name email")
          .populate("project", "name")
          .sort({ createdAt: -1 })
          .limit(5),
      ]);

    res.json({
      totalProjects,
      totalTasks,
      inProgress,
      done,
      recentProjects,
      recentTasks,
    });
  } catch (error) {
    res.status(500).json({ message: "Unable to load dashboard" });
  }
};
