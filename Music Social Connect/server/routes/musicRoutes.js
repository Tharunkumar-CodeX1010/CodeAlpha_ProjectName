import express from "express";
import {
  getAllMusic,
  getMusic,
  getTrending,
  getTrendingHashtags,
  searchMusic,
} from "../controllers/musicController.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

router.get("/trending/hashtags", protect, getTrendingHashtags);
router.get("/trending", protect, getTrending);
router.get("/search", protect, searchMusic);
router.get("/:id", protect, getMusic);
router.get("/", protect, getAllMusic);

export default router;
