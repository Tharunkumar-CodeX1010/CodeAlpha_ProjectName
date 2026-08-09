import Project from "../models/Project.js";
import Task from "../models/Task.js";
import Comment from "../models/Comment.js";
import User from "../models/User.js";

export const getProjects = async (req, res) => {
  try {
    const projects = await Project.find({
      $or: [{ owner: req.user._id }, { members: req.user._id }],
    })
      .populate("owner", "name email")
      .sort({ createdAt: -1 });

    const projectsWithStats = await Promise.all(
      projects.map(async (project) => {
        const total = await Task.countDocuments({ project: project._id });
        const done = await Task.countDocuments({
          project: project._id,
          status: "done",
        });
        return {
          ...project.toObject(),
          stats: {
            total,
            done,
            progress: total === 0 ? 0 : Math.round((done / total) * 100),
          },
        };
      })
    );

    res.json(projectsWithStats);
  } catch (error) {
    res.status(500).json({ message: "Unable to load projects" });
  }
};

export const getProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate("owner", "name email")
      .populate("members", "name email");

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    const isOwner = project.owner._id.toString() === req.user._id.toString();
    const isMember = project.members.some(
      (m) => m._id.toString() === req.user._id.toString()
    );

    if (!isOwner && !isMember) {
      return res
        .status(403)
        .json({ message: "You do not have access to this project" });
    }

    const [tasks, total, done, inProgress, todo] = await Promise.all([
      Task.find({ project: project._id })
        .populate("assignedTo", "name email")
        .sort({ createdAt: -1 }),
      Task.countDocuments({ project: project._id }),
      Task.countDocuments({ project: project._id, status: "done" }),
      Task.countDocuments({ project: project._id, status: "in_progress" }),
      Task.countDocuments({ project: project._id, status: "todo" }),
    ]);

    res.json({
      project,
      tasks,
      stats: {
        total,
        done,
        inProgress,
        todo,
        progress: total === 0 ? 0 : Math.round((done / total) * 100),
      },
    });
  } catch (error) {
    res.status(500).json({ message: "Unable to load project" });
  }
};

export const createProject = async (req, res) => {
  try {
    const { name, description } = req.body;

    if (!name) {
      return res.status(400).json({ message: "Project name is required" });
    }

    const project = await Project.create({
      name,
      description,
      owner: req.user._id,
      members: [req.user._id],
    });

    const populated = await project.populate("owner", "name email");
    res.status(201).json(populated);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Unable to create project. Please try again." });
  }
};

export const deleteProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    if (project.owner.toString() !== req.user._id.toString()) {
      return res
        .status(403)
        .json({ message: "Only the project owner can delete this project" });
    }

    const tasks = await Task.find({ project: project._id });
    const taskIds = tasks.map((t) => t._id);
    await Comment.deleteMany({ task: { $in: taskIds } });
    await Task.deleteMany({ project: project._id });
    await project.deleteOne();

    res.json({ message: "Project deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Unable to delete project" });
  }
};

export const addMember = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    if (project.owner.toString() !== req.user._id.toString()) {
      return res
        .status(403)
        .json({ message: "Only the project owner can manage members" });
    }

    const { userId } = req.body;
    if (!userId) {
      return res.status(400).json({ message: "User is required" });
    }

    if (project.members.some((m) => m.toString() === userId)) {
      return res.status(400).json({ message: "User is already a member" });
    }

    project.members.push(userId);
    await project.save();

    const populated = await project.populate("members", "name email");
    res.json(populated.members);
  } catch (error) {
    res.status(500).json({ message: "Unable to add member" });
  }
};

export const removeMember = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    if (project.owner.toString() !== req.user._id.toString()) {
      return res
        .status(403)
        .json({ message: "Only the project owner can manage members" });
    }

    const { userId } = req.params;
    if (userId === req.user._id.toString()) {
      return res
        .status(400)
        .json({ message: "The owner cannot be removed" });
    }

    project.members = project.members.filter(
      (m) => m.toString() !== userId
    );
    await project.save();

    const populated = await project.populate("members", "name email");
    res.json(populated.members);
  } catch (error) {
    res.status(500).json({ message: "Unable to remove member" });
  }
};

export const getUsers = async (req, res) => {
  try {
    const users = await User.find({}, "name email").sort({ name: 1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: "Unable to load users" });
  }
};
