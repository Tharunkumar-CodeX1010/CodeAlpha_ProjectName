import express from "express";
import {
  getProjects,
  getProject,
  createProject,
  deleteProject,
  addMember,
  removeMember,
  getUsers,
} from "../controllers/projectController.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

router.get("/users", protect, getUsers);
router.get("/", protect, getProjects);
router.post("/", protect, createProject);
router.get("/:id", protect, getProject);
router.put("/:id/members", protect, addMember);
router.delete("/:id/members/:userId", protect, removeMember);
router.delete("/:id", protect, deleteProject);

export default router;
