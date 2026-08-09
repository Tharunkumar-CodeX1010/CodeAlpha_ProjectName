import express from "express";
import {
  getComments,
  createComment,
  deleteComment,
} from "../controllers/commentController.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

router.get("/tasks/:taskId/comments", protect, getComments);
router.post("/tasks/:taskId/comments", protect, createComment);
router.delete("/comments/:id", protect, deleteComment);

export default router;
