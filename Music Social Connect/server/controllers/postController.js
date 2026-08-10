import Post from "../models/Post.js";
import Comment from "../models/Comment.js";
import Notification from "../models/Notification.js";
import User from "../models/User.js";
import { serializePost } from "../utils/postResponse.js";

const extractHashtags = (content = "") => {
  const matches = content.match(/#[\w]+/g) || [];
  return [...new Set(matches.map((h) => h.slice(1).toLowerCase()))].slice(0, 10);
};

const AUTHOR_SELECT = "name username profileImage";

export const getFeed = async (req, res) => {
  try {
    const { mode = "home" } = req.query;

    let query = {};

    if (mode === "home") {
      const following = req.user.following.map((f) => f.toString());
      const ids = [...following, req.user._id.toString()];
      query = { author: { $in: ids } };
    }

    const posts = await Post.find(query)
      .populate("author", AUTHOR_SELECT)
      .sort({ createdAt: -1 })
      .limit(50);

    const commentCounts = await Comment.aggregate([
      { $match: { post: { $in: posts.map((p) => p._id) } } },
      { $group: { _id: "$post", count: { $sum: 1 } } },
    ]);
    const countMap = Object.fromEntries(
      commentCounts.map((c) => [c._id.toString(), c.count])
    );

    res.json(
      posts.map((p) =>
        serializePost(
          { ...p.toObject(), commentsCount: countMap[p._id.toString()] || 0 },
          req.user._id
        )
      )
    );
  } catch (error) {
    res.status(500).json({ message: "Unable to load feed" });
  }
};

export const getDiscoverPosts = async (req, res) => {
  try {
    const posts = await Post.find({ music: { $ne: null } })
      .populate("author", AUTHOR_SELECT)
      .sort({ createdAt: -1 })
      .limit(50);

    const commentCounts = await Comment.aggregate([
      { $match: { post: { $in: posts.map((p) => p._id) } } },
      { $group: { _id: "$post", count: { $sum: 1 } } },
    ]);
    const countMap = Object.fromEntries(
      commentCounts.map((c) => [c._id.toString(), c.count])
    );

    res.json(
      posts.map((p) =>
        serializePost(
          { ...p.toObject(), commentsCount: countMap[p._id.toString()] || 0 },
          req.user._id
        )
      )
    );
  } catch (error) {
    res.status(500).json({ message: "Unable to load discovery feed" });
  }
};

export const getPost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id).populate("author", AUTHOR_SELECT);

    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    const commentsCount = await Comment.countDocuments({ post: post._id });

    res.json(serializePost({ ...post.toObject(), commentsCount }, req.user._id));
  } catch (error) {
    res.status(500).json({ message: "Unable to load post" });
  }
};

export const createPost = async (req, res) => {
  try {
    const { content, music, poll } = req.body;

    const trimmedContent = (content || "").trim();

    if (!trimmedContent && !music && !poll && !req.file) {
      return res.status(400).json({ message: "Post cannot be empty" });
    }

    if (trimmedContent.length > 1000) {
      return res
        .status(400)
        .json({ message: "Post cannot exceed 1000 characters" });
    }

    let pollData = null;
    if (poll && poll.question && Array.isArray(poll.options)) {
      const options = poll.options
        .map((o) => (typeof o === "string" ? o.trim() : o?.text?.trim()))
        .filter(Boolean);
      if (options.length < 2) {
        return res
          .status(400)
          .json({ message: "A poll needs at least 2 options" });
      }
      if (options.length > 6) {
        return res
          .status(400)
          .json({ message: "A poll can have at most 6 options" });
      }
      if (poll.question.trim().length > 200) {
        return res
          .status(400)
          .json({ message: "Poll question cannot exceed 200 characters" });
      }
      pollData = {
        question: poll.question.trim(),
        options: options.map((text) => ({ text, votes: [] })),
      };
    }

    let musicData = null;
    if (music && (music.title || music.audioUrl)) {
      musicData = {
        title: (music.title || "").trim(),
        artist: (music.artist || "").trim(),
        coverImage: music.coverImage || "",
        audioUrl: music.audioUrl || "",
        duration: music.duration || 0,
        genre: music.genre || "",
      };
    }

    const hashtags = extractHashtags(trimmedContent);

    const post = await Post.create({
      author: req.user._id,
      content: trimmedContent,
      image: req.file ? `/uploads/${req.file.filename}` : "",
      music: musicData,
      hashtags,
      poll: pollData,
    });

    const populated = await post.populate("author", AUTHOR_SELECT);
    res.status(201).json(serializePost(populated, req.user._id));
  } catch (error) {
    if (error?.name === "ValidationError") {
      return res
        .status(400)
        .json({ message: Object.values(error.errors)[0]?.message });
    }
    res.status(500).json({ message: "Unable to publish post. Please try again." });
  }
};

export const deletePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    if (post.author.toString() !== req.user._id.toString()) {
      return res
        .status(403)
        .json({ message: "You can only delete your own posts" });
    }

    await Comment.deleteMany({ post: post._id });
    await Notification.deleteMany({ post: post._id });
    await post.deleteOne();

    res.json({ message: "Post deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Unable to delete post" });
  }
};

export const likePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    const alreadyLiked = post.likes.some(
      (l) => l.toString() === req.user._id.toString()
    );
    if (alreadyLiked) {
      return res.status(400).json({ message: "Post already liked" });
    }

    post.likes.push(req.user._id);
    await post.save();

    if (post.author.toString() !== req.user._id.toString()) {
      await Notification.create({
        recipient: post.author,
        sender: req.user._id,
        type: "like",
        post: post._id,
        message: `${req.user.name} liked your post`,
      });
    }

    res.json({ isLiked: true, likesCount: post.likes.length });
  } catch (error) {
    res.status(500).json({ message: "Unable to like post" });
  }
};

export const unlikePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    post.likes = post.likes.filter(
      (l) => l.toString() !== req.user._id.toString()
    );
    await post.save();

    res.json({ isLiked: false, likesCount: post.likes.length });
  } catch (error) {
    res.status(500).json({ message: "Unable to unlike post" });
  }
};

export const savePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    if (post.savedBy.some((s) => s.toString() === req.user._id.toString())) {
      return res.status(400).json({ message: "Post already saved" });
    }

    post.savedBy.push(req.user._id);
    await post.save();

    res.json({ isSaved: true });
  } catch (error) {
    res.status(500).json({ message: "Unable to save post" });
  }
};

export const unsavePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    post.savedBy = post.savedBy.filter(
      (s) => s.toString() !== req.user._id.toString()
    );
    await post.save();

    res.json({ isSaved: false });
  } catch (error) {
    res.status(500).json({ message: "Unable to remove saved post" });
  }
};

export const getSavedPosts = async (req, res) => {
  try {
    const posts = await Post.find({ savedBy: req.user._id })
      .populate("author", AUTHOR_SELECT)
      .sort({ createdAt: -1 })
      .limit(50);

    const commentCounts = await Comment.aggregate([
      { $match: { post: { $in: posts.map((p) => p._id) } } },
      { $group: { _id: "$post", count: { $sum: 1 } } },
    ]);
    const countMap = Object.fromEntries(
      commentCounts.map((c) => [c._id.toString(), c.count])
    );

    res.json(
      posts.map((p) =>
        serializePost(
          { ...p.toObject(), commentsCount: countMap[p._id.toString()] || 0 },
          req.user._id
        )
      )
    );
  } catch (error) {
    res.status(500).json({ message: "Unable to load saved posts" });
  }
};

export const getPostsByHashtag = async (req, res) => {
  try {
    const { hashtag } = req.params;
    const tag = hashtag.toLowerCase().replace(/^#/, "");

    const posts = await Post.find({ hashtags: tag })
      .populate("author", AUTHOR_SELECT)
      .sort({ createdAt: -1 })
      .limit(50);

    const commentCounts = await Comment.aggregate([
      { $match: { post: { $in: posts.map((p) => p._id) } } },
      { $group: { _id: "$post", count: { $sum: 1 } } },
    ]);
    const countMap = Object.fromEntries(
      commentCounts.map((c) => [c._id.toString(), c.count])
    );

    res.json(
      posts.map((p) =>
        serializePost(
          { ...p.toObject(), commentsCount: countMap[p._id.toString()] || 0 },
          req.user._id
        )
      )
    );
  } catch (error) {
    res.status(500).json({ message: "Unable to load posts" });
  }
};

export const searchPosts = async (req, res) => {
  try {
    const { q } = req.query;

    if (!q || !q.trim()) {
      return res.json([]);
    }

    const term = q.trim();
    const query = term.startsWith("#")
      ? { hashtags: term.slice(1).toLowerCase() }
      : {
          $or: [
            { content: { $regex: new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i") } },
            { "music.title": { $regex: new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i") } },
            { "music.artist": { $regex: new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i") } },
          ],
        };

    const posts = await Post.find(query)
      .populate("author", AUTHOR_SELECT)
      .sort({ createdAt: -1 })
      .limit(20);

    const commentCounts = await Comment.aggregate([
      { $match: { post: { $in: posts.map((p) => p._id) } } },
      { $group: { _id: "$post", count: { $sum: 1 } } },
    ]);
    const countMap = Object.fromEntries(
      commentCounts.map((c) => [c._id.toString(), c.count])
    );

    res.json(
      posts.map((p) =>
        serializePost(
          { ...p.toObject(), commentsCount: countMap[p._id.toString()] || 0 },
          req.user._id
        )
      )
    );
  } catch (error) {
    res.status(500).json({ message: "Unable to search posts" });
  }
};

export const votePoll = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post || !post.poll) {
      return res.status(404).json({ message: "Poll not found" });
    }

    const { optionIndex } = req.body;
    const options = post.poll.options;

    if (
      optionIndex === undefined ||
      optionIndex === null ||
      !Number.isInteger(optionIndex) ||
      optionIndex < 0 ||
      optionIndex >= options.length
    ) {
      return res.status(400).json({ message: "Invalid poll option" });
    }

    const userIdStr = req.user._id.toString();
    const alreadyVoted = options.some((o) =>
      o.votes.some((v) => v.toString() === userIdStr)
    );
    if (alreadyVoted) {
      return res.status(400).json({ message: "You have already voted" });
    }

    options[optionIndex].votes.push(req.user._id);
    await post.save();

    res.json(serializePost(post, req.user._id));
  } catch (error) {
    res.status(500).json({ message: "Unable to submit vote" });
  }
};
