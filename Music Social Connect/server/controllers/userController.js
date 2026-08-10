import User from "../models/User.js";
import Post from "../models/Post.js";
import Notification from "../models/Notification.js";

const publicUser = (user) => ({
  _id: user._id,
  name: user.name,
  username: user.username,
  profileImage: user.profileImage,
  bio: user.bio,
  musicInterests: user.musicInterests,
  currentlyListening: user.currentlyListening,
  createdAt: user.createdAt,
});

export const getProfile = async (req, res) => {
  try {
    const { username } = req.params;

    const user = await User.findOne({ username: username.toLowerCase() });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const [postsCount, followersCount, followingCount, posts] =
      await Promise.all([
        Post.countDocuments({ author: user._id }),
        user.followers.length,
        user.following.length,
        Post.find({ author: user._id })
          .populate("author", "name username profileImage")
          .sort({ createdAt: -1 })
          .limit(50),
      ]);

    const isFollowing =
      req.user &&
      user.followers.some((f) => f.toString() === req.user._id.toString());
    const isOwn = req.user && req.user._id.toString() === user._id.toString();

    res.json({
      user: publicUser(user),
      stats: { posts: postsCount, followers: followersCount, following: followingCount },
      isFollowing,
      isOwn,
      posts,
    });
  } catch (error) {
    res.status(500).json({ message: "Unable to load profile" });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const { name, bio, musicInterests, currentlyListening } = req.body;

    if (name !== undefined) {
      if (!name.trim()) {
        return res.status(400).json({ message: "Name cannot be empty" });
      }
      user.name = name.trim();
    }

    if (bio !== undefined) user.bio = bio.trim();

    if (musicInterests !== undefined) {
      if (!Array.isArray(musicInterests) || musicInterests.length > 12) {
        return res
          .status(400)
          .json({ message: "Music interests must be a list of up to 12 items" });
      }
      user.musicInterests = musicInterests
        .map((i) => String(i).trim())
        .filter(Boolean)
        .slice(0, 12);
    }

    if (currentlyListening !== undefined) {
      user.currentlyListening = {
        title: currentlyListening.title || "",
        artist: currentlyListening.artist || "",
      };
    }

    if (req.file) {
      user.profileImage = `/uploads/${req.file.filename}`;
    }

    await user.save();

    const updated = await User.findById(user._id).select("-password");
    res.json(updated);
  } catch (error) {
    if (error?.name === "ValidationError") {
      return res
        .status(400)
        .json({ message: Object.values(error.errors)[0]?.message });
    }
    res.status(500).json({ message: "Unable to update profile" });
  }
};

export const followUser = async (req, res) => {
  try {
    const target = await User.findById(req.params.id);

    if (!target) {
      return res.status(404).json({ message: "User not found" });
    }

    if (target._id.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: "You cannot follow yourself" });
    }

    const alreadyFollowing = req.user.following.some(
      (f) => f.toString() === target._id.toString()
    );
    if (alreadyFollowing) {
      return res.status(400).json({ message: "Already following this user" });
    }

    await User.updateOne(
      { _id: req.user._id },
      { $addToSet: { following: target._id } }
    );
    await User.updateOne(
      { _id: target._id },
      { $addToSet: { followers: req.user._id } }
    );

    await Notification.create({
      recipient: target._id,
      sender: req.user._id,
      type: "follow",
      message: `${req.user.name} started following you`,
    });

    res.json({ following: true });
  } catch (error) {
    res.status(500).json({ message: "Unable to follow user" });
  }
};

export const unfollowUser = async (req, res) => {
  try {
    const target = await User.findById(req.params.id);

    if (!target) {
      return res.status(404).json({ message: "User not found" });
    }

    await User.updateOne(
      { _id: req.user._id },
      { $pull: { following: target._id } }
    );
    await User.updateOne(
      { _id: target._id },
      { $pull: { followers: req.user._id } }
    );

    res.json({ following: false });
  } catch (error) {
    res.status(500).json({ message: "Unable to unfollow user" });
  }
};

export const getPopularUsers = async (req, res) => {
  try {
    const users = await User.find({})
      .select("name username profileImage bio musicInterests followers")
      .sort({ followers: -1 })
      .limit(12);

    const withCounts = users.map((u) => ({
      ...publicUser(u),
      followersCount: u.followers.length,
    }));

    const sorted = withCounts.sort((a, b) => b.followersCount - a.followersCount);
    res.json(sorted.slice(0, 12));
  } catch (error) {
    res.status(500).json({ message: "Unable to load users" });
  }
};

export const searchUsers = async (req, res) => {
  try {
    const { q } = req.query;

    if (!q || !q.trim()) {
      return res.json([]);
    }

    const regex = new RegExp(q.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");

    const users = await User.find({
      $or: [{ name: regex }, { username: regex }],
    })
      .select("name username profileImage bio")
      .limit(10)
      .sort({ name: 1 });

    res.json(users.map(publicUser));
  } catch (error) {
    res.status(500).json({ message: "Unable to search users" });
  }
};
