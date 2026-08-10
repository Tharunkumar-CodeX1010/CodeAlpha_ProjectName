import Music from "../models/Music.js";
import Post from "../models/Post.js";

export const getAllMusic = async (req, res) => {
  try {
    const { genre } = req.query;
    const query = genre ? { genre } : {};
    const tracks = await Music.find(query).sort({ title: 1 });
    res.json(tracks);
  } catch (error) {
    res.status(500).json({ message: "Unable to load music library" });
  }
};

export const getMusic = async (req, res) => {
  try {
    const track = await Music.findById(req.params.id);
    if (!track) {
      return res.status(404).json({ message: "Track not found" });
    }
    res.json(track);
  } catch (error) {
    res.status(500).json({ message: "Unable to load track" });
  }
};

export const getTrending = async (req, res) => {
  try {
    const tracks = await Music.find().limit(6);
    res.json(tracks);
  } catch (error) {
    res.status(500).json({ message: "Unable to load trending music" });
  }
};

export const searchMusic = async (req, res) => {
  try {
    const q = (req.query.q || "").trim();
    if (!q) return res.json([]);
    const tracks = await Music.find({
      $or: [
        { title: { $regex: q, $options: "i" } },
        { artist: { $regex: q, $options: "i" } },
        { genre: { $regex: q, $options: "i" } },
      ],
    }).limit(20);
    res.json(tracks);
  } catch (error) {
    res.status(500).json({ message: "Unable to search music" });
  }
};

export const getTrendingHashtags = async (req, res) => {
  try {
    const results = await Post.aggregate([
      { $unwind: "$hashtags" },
      { $group: { _id: "$hashtags", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ]);
    res.json(results.map((r) => ({ tag: r._id, count: r.count })));
  } catch (error) {
    res.status(500).json({ message: "Unable to load trending hashtags" });
  }
};
