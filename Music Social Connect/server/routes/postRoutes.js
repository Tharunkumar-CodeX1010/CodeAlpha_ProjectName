import express from "express";
import {
  getFeed,
  getDiscoverPosts,
  getPost,
  createPost,
  deletePost,
  likePost,
  unlikePost,
  savePost,
  unsavePost,
  getSavedPosts,
  getPostsByHashtag,
  searchPosts,
  votePoll,
} from "../controllers/postController.js";
import { protect } from "../middleware/auth.js";
import { upload } from "../middleware/upload.js";

const router = express.Router();

router.get("/", protect, getFeed);
router.get("/discover", protect, getDiscoverPosts);
router.get("/saved", protect, getSavedPosts);
router.get("/hashtag/:hashtag", protect, getPostsByHashtag);
router.get("/search", protect, searchPosts);
router.get("/:id", protect, getPost);
router.post("/", protect, upload.single("image"), createPost);
router.delete("/:id", protect, deletePost);
router.post("/:id/like", protect, likePost);
router.delete("/:id/like", protect, unlikePost);
router.post("/:id/save", protect, savePost);
router.delete("/:id/save", protect, unsavePost);
router.post("/:id/vote", protect, votePoll);

export default router;
