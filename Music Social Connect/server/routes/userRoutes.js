import express from "express";
import {
  getProfile,
  updateProfile,
  followUser,
  unfollowUser,
  searchUsers,
  getPopularUsers,
} from "../controllers/userController.js";
import { protect } from "../middleware/auth.js";
import { upload } from "../middleware/upload.js";

const router = express.Router();

router.get("/popular", protect, getPopularUsers);
router.get("/search", protect, searchUsers);
router.put("/profile", protect, upload.single("profileImage"), updateProfile);
router.post("/:id/follow", protect, followUser);
router.delete("/:id/follow", protect, unfollowUser);
router.get("/:username", protect, getProfile);

export default router;
