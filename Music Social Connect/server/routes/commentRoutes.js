import express from "express";
import {
  getComments,
  addComment,
  deleteComment,
} from "../controllers/commentController.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

router.get("/posts/:id/comments", protect, getComments);
router.post("/posts/:id/comments", protect, addComment);
router.delete("/comments/:id", protect, deleteComment);

export default router;
