import express from "express";
import {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
  getMyTasks,
} from "../controllers/taskController.js";
import { protect } from "../middleware/auth.js";
import { isProjectMember } from "../middleware/error.js";

const router = express.Router();

router.get("/tasks/assigned/me", protect, getMyTasks);
router.get("/projects/:projectId/tasks", protect, isProjectMember, getTasks);
router.post("/projects/:projectId/tasks", protect, isProjectMember, createTask);
router.put("/tasks/:id", protect, updateTask);
router.delete("/tasks/:id", protect, deleteTask);

export default router;
