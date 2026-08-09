import Comment from "../models/Comment.js";
import Task from "../models/Task.js";
import Project from "../models/Project.js";

const canAccessProject = async (projectId, userId) => {
  const project = await Project.findById(projectId);
  if (!project) return null;
  const isOwner = project.owner.toString() === userId.toString();
  const isMember = project.members.some(
    (m) => m.toString() === userId.toString()
  );
  if (isOwner || isMember) return project;
  return false;
};

export const getComments = async (req, res) => {
  try {
    const task = await Task.findById(req.params.taskId);
    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    const access = await canAccessProject(task.project, req.user._id);
    if (access === false) {
      return res
        .status(403)
        .json({ message: "You do not have access to this task" });
    }

    const comments = await Comment.find({ task: req.params.taskId })
      .populate("user", "name email")
      .sort({ createdAt: 1 });
    res.json(comments);
  } catch (error) {
    res.status(500).json({ message: "Unable to load comments" });
  }
};

export const createComment = async (req, res) => {
  try {
    const task = await Task.findById(req.params.taskId);
    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    const access = await canAccessProject(task.project, req.user._id);
    if (access === false) {
      return res
        .status(403)
        .json({ message: "You do not have access to this task" });
    }

    const { text } = req.body;
    if (!text || !text.trim()) {
      return res.status(400).json({ message: "Comment cannot be empty" });
    }

    const comment = await Comment.create({
      task: req.params.taskId,
      user: req.user._id,
      text: text.trim(),
    });

    const populated = await comment.populate("user", "name email");
    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: "Unable to add comment" });
  }
};

export const deleteComment = async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);

    if (!comment) {
      return res.status(404).json({ message: "Comment not found" });
    }

    if (comment.user.toString() !== req.user._id.toString()) {
      return res
        .status(403)
        .json({ message: "You can only delete your own comments" });
    }

    await comment.deleteOne();
    res.json({ message: "Comment deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Unable to delete comment" });
  }
};
