import "dotenv/config";
import mongoose from "mongoose";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import User from "../models/User.js";
import Post from "../models/Post.js";
import Comment from "../models/Comment.js";
import Notification from "../models/Notification.js";
import Music from "../models/Music.js";
import { generateAllAudio } from "./generateAudio.js";
import { generateAllAssets } from "./generateAssets.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const musicDir = path.join(__dirname, "../public/music");

function wavDuration(filePath) {
  const buf = fs.readFileSync(filePath);
  const byteRate = buf.readUInt32LE(28);
  const dataSize = buf.readUInt32LE(40);
  return Math.round(dataSize / byteRate);
}

const trackDefs = [
  { key: "midnight-drive", title: "Midnight Drive", artist: "Kai Rivers", genre: "Lo-Fi" },
  { key: "sunset-loops", title: "Sunset Loops", artist: "Mellow Pine", genre: "Lo-Fi" },
  { key: "neon-alley", title: "Neon Alley", artist: "Cassette Club", genre: "Synthwave" },
  { key: "crimson-skies", title: "Crimson Skies", artist: "The Amplifiers", genre: "Rock" },
  { key: "palm-court", title: "Palm Court", artist: "Blue Note Collective", genre: "Jazz" },
  { key: "monsoon-rain", title: "Monsoon Rain", artist: "Raga & Rhyme", genre: "Indian" },
  { key: "concrete-poetry", title: "Concrete Poetry", artist: "Boom Bap Theory", genre: "Hip-Hop" },
  { key: "paper-planes", title: "Paper Planes", artist: "Field Notes", genre: "Indie" },
];

const seedUsers = [
  {
    name: "Maya Iyer",
    username: "maya",
    email: "maya@connectly.demo",
    password: "secret123",
    bio: "Lo-fi collector. I take notes at 3am and play them at dusk.",
    musicInterests: ["Lo-Fi", "Indie", "Jazz"],
    avatar: 1,
    listening: "Sunset Loops",
  },
  {
    name: "Arjun Mehta",
    username: "arjun",
    email: "arjun@connectly.demo",
    password: "secret123",
    bio: "Rock on weekdays, raga on weekends.",
    musicInterests: ["Rock", "Indian", "Classical"],
    avatar: 2,
    listening: "Crimson Skies",
  },
  {
    name: "Priya Sharma",
    username: "priya",
    email: "priya@connectly.demo",
    password: "secret123",
    bio: "Playlists are a love language.",
    musicInterests: ["Pop", "Hip-Hop", "Indie"],
    avatar: 3,
    listening: "Concrete Poetry",
  },
  {
    name: "Rahul Verma",
    username: "rahul",
    email: "rahul@connectly.demo",
    password: "secret123",
    bio: "Bass lines > small talk.",
    musicInterests: ["Hip-Hop", "Synthwave"],
    avatar: 4,
    listening: "Neon Alley",
  },
  {
    name: "Sana Kapoor",
    username: "sana",
    email: "sana@connectly.demo",
    password: "secret123",
    bio: "Jazz nights and quiet mornings.",
    musicInterests: ["Jazz", "Lo-Fi", "Classical"],
    avatar: 5,
    listening: "Palm Court",
  },
  {
    name: "Tharun Kumar",
    username: "tharun",
    email: "tharun@connectly.demo",
    password: "secret123",
    bio: "Full-stack dev. My loop pedal is my second keyboard.",
    musicInterests: ["Lo-Fi", "Indie", "Hip-Hop"],
    avatar: 6,
    listening: "Midnight Drive",
  },
];

const seedPosts = [
  {
    author: "maya",
    content:
      "Late night coding hits different with this one. #NightVibes #LoFi",
    music: "midnight-drive",
    likesBy: ["arjun", "priya", "rahul"],
    savedBy: ["priya", "tharun"],
    comments: [
      { by: "arjun", text: "This whole album is perfect for focus." },
      { by: "priya", text: "Adding this to tonight's rotation." },
    ],
  },
  {
    author: "arjun",
    content:
      "Weekend mode: loud guitars, zero alarms. #Rock #Weekend",
    music: "crimson-skies",
    likesBy: ["maya", "sana"],
    savedBy: ["rahul"],
    comments: [{ by: "maya", text: "Turn it up! 🔊" }],
  },
  {
    author: "priya",
    content:
      "City lights + boom bap = the only equation I need. #HipHop #NightVibes",
    music: "concrete-poetry",
    likesBy: ["rahul", "tharun", "arjun", "maya"],
    savedBy: ["maya", "sana"],
    comments: [
      { by: "rahul", text: "That bass drop is criminal." },
      { by: "tharun", text: "Certified banger." },
    ],
  },
  {
    author: "sana",
    content:
      "Sunday morning, coffee, and warm brass. Nothing else on the calendar. #Jazz #Morning",
    music: "palm-court",
    likesBy: ["maya", "priya"],
    savedBy: ["arjun"],
    comments: [{ by: "priya", text: "This is the exact vibe I needed today." }],
  },
  {
    author: "tharun",
    content:
      "Shipped a feature, closed the laptop, pressed play. Balance restored. #Indie #DevLife",
    music: "paper-planes",
    likesBy: ["maya", "rahul", "priya"],
    savedBy: [],
    comments: [{ by: "maya", text: "Best feeling ever. Congrats!" }],
  },
  {
    author: "rahul",
    content:
      "The city goes synth after midnight. Proof below. #Synthwave #NightVibes",
    music: "neon-alley",
    likesBy: ["tharun", "arjun"],
    savedBy: ["priya"],
    comments: [{ by: "arjun", text: "Neon dreams detected." }],
  },
  {
    author: "maya",
    content:
      "Which genre is carrying your playlist this month? #LoFi #HipHop #Rock #Jazz",
    poll: {
      question: "Which genre are you listening to most?",
      options: ["Lo-Fi", "Hip-Hop", "Rock", "Jazz"],
      votes: [
        ["tharun", "priya"],
        ["rahul"],
        ["arjun"],
        ["sana"],
      ],
    },
    likesBy: ["priya", "arjun"],
    savedBy: [],
    comments: [{ by: "sana", text: "Jazz and it's not close." }],
  },
];

async function seed() {
  console.log("Generating audio + assets if missing...");
  generateAllAudio();
  generateAllAssets();

  const reset = process.argv.includes("--reset");
  if (reset) {
    console.log("Resetting existing data...");
    await Promise.all([
      User.deleteMany({}),
      Post.deleteMany({}),
      Comment.deleteMany({}),
      Notification.deleteMany({}),
      Music.deleteMany({}),
    ]);
  }

  const existing = await Music.countDocuments();
  if (existing === 0) {
    for (const t of trackDefs) {
      const filePath = path.join(musicDir, `${t.key}.wav`);
      await Music.create({
        title: t.title,
        artist: t.artist,
        genre: t.genre,
        coverImage: `/covers/${t.key}.svg`,
        audioUrl: `/music/${t.key}.wav`,
        duration: wavDuration(filePath),
      });
    }
    console.log(`Seeded ${trackDefs.length} tracks`);
  }

  const usersByName = {};
  for (const s of seedUsers) {
    const existingUser = await User.findOne({ username: s.username });
    if (existingUser) {
      usersByName[s.username] = existingUser;
      continue;
    }
    const user = await User.create({
      name: s.name,
      username: s.username,
      email: s.email,
      password: s.password,
      bio: s.bio,
      musicInterests: s.musicInterests,
      profileImage: `/avatars/avatar-${s.avatar}.svg`,
    });
    usersByName[s.username] = user;
  }

  const tracksByKey = {};
  for (const t of trackDefs) {
    tracksByKey[t.key] = await Music.findOne({ title: t.title });
  }

  const follows = {
    maya: ["arjun", "priya", "tharun"],
    arjun: ["maya", "rahul"],
    priya: ["maya", "rahul", "sana"],
    rahul: ["priya", "tharun"],
    sana: ["maya", "priya"],
    tharun: ["maya", "priya", "rahul", "sana"],
  };

  for (const [username, following] of Object.entries(follows)) {
    const user = usersByName[username];
    for (const target of following) {
      const t = usersByName[target];
      if (!t) continue;
      const has = user.following.some((f) => f.toString() === t._id.toString());
      if (!has) {
        user.following.push(t._id);
        t.followers.push(user._id);
        await user.save();
        await t.save();
      }
    }
  }

  const tracksById = Object.values(tracksByKey);
  const byTitle = (title) =>
    tracksById.find((t) => t.title === title) || tracksById[0];

  for (const sp of seedPosts) {
    const author = usersByName[sp.author];
    const existing = await Post.findOne({ author: author._id, content: sp.content });
    if (existing) continue;

    const music = sp.music
      ? {
          title: byTitle(sp.music).title,
          artist: byTitle(sp.music).artist,
          coverImage: byTitle(sp.music).coverImage,
          audioUrl: byTitle(sp.music).audioUrl,
          duration: byTitle(sp.music).duration,
          genre: byTitle(sp.music).genre,
        }
      : null;

    const hashtags = [...new Set((sp.content.match(/#[\w]+/g) || []).map((h) => h.slice(1).toLowerCase()))];

    const post = await Post.create({
      author: author._id,
      content: sp.content,
      music,
      hashtags,
      poll: sp.poll
        ? {
            question: sp.poll.question,
            options: sp.poll.options.map((text, i) => ({
              text,
              votes: (sp.poll.votes[i] || []).map((u) => usersByName[u]._id),
            })),
          }
        : null,
    });

    for (const username of sp.likesBy) {
      const u = usersByName[username];
      if (u) post.likes.push(u._id);
    }
    for (const username of sp.savedBy) {
      const u = usersByName[username];
      if (u) post.savedBy.push(u._id);
    }
    await post.save();

    for (const c of sp.comments) {
      const u = usersByName[c.by];
      if (!u) continue;
      await Comment.create({ post: post._id, author: u._id, content: c.text });
    }
  }

  for (const u of Object.values(usersByName)) {
    if (u.currentlyListening.title) continue;
    const track = byTitle(u.musicInterests[0] ? tracksById.find((t) => t.genre === u.musicInterests[0])?.title : null);
    if (track) {
      u.currentlyListening = { title: track.title, artist: track.artist };
      await u.save();
    }
  }

  const users = await User.countDocuments();
  const posts = await Post.countDocuments();
  const comments = await Comment.countDocuments();
  const tracks = await Music.countDocuments();

  console.log("Seed complete:");
  console.log(`  Users: ${users}`);
  console.log(`  Posts: ${posts}`);
  console.log(`  Comments: ${comments}`);
  console.log(`  Music tracks: ${tracks}`);
}

mongoose
  .connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 5000 })
  .then(seed)
  .then(() => mongoose.disconnect())
  .then(() => {
    console.log("Done. Demo login: maya@connectly.demo / secret123");
    process.exit(0);
  })
  .catch((err) => {
    console.error("Seed failed:", err.message);
    process.exit(1);
  });
