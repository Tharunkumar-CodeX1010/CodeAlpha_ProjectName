import User from "../models/User.js";
import Post from "../models/Post.js";
import Comment from "../models/Comment.js";
import { serializePost } from "../utils/postResponse.js";

const escapeRegex = (term) => term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const searchAll = async (req, res) => {
  try {
    const { q } = req.query;

    if (!q || !q.trim()) {
      return res.json({ users: [], posts: [] });
    }

    const term = q.trim();
    const regex = new RegExp(escapeRegex(term), "i");

    const users = await User.find({
      $or: [{ name: regex }, { username: regex }],
    })
      .select("name username profileImage bio musicInterests")
      .limit(10)
      .sort({ name: 1 });

    const postQuery = term.startsWith("#")
      ? { hashtags: term.slice(1).toLowerCase() }
      : {
          $or: [
            { content: regex },
            { "music.title": regex },
            { "music.artist": regex },
          ],
        };

    const posts = await Post.find(postQuery)
      .populate("author", "name username profileImage")
      .sort({ createdAt: -1 })
      .limit(20);

    const commentCounts = await Comment.aggregate([
      { $match: { post: { $in: posts.map((p) => p._id) } } },
      { $group: { _id: "$post", count: { $sum: 1 } } },
    ]);
    const countMap = Object.fromEntries(
      commentCounts.map((c) => [c._id.toString(), c.count])
    );

    res.json({
      users: users.map((u) => ({
        _id: u._id,
        name: u.name,
        username: u.username,
        profileImage: u.profileImage,
        bio: u.bio,
        musicInterests: u.musicInterests,
      })),
      posts: posts.map((p) =>
        serializePost(
          { ...p.toObject(), commentsCount: countMap[p._id.toString()] || 0 },
          req.user._id
        )
      ),
    });
  } catch (error) {
    res.status(500).json({ message: "Unable to search" });
  }
};
