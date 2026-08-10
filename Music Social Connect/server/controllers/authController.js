import User from "../models/User.js";
import { generateToken } from "../utils/generateToken.js";

const EMAIL_RE = /^\S+@\S+\.\S+$/;
const USERNAME_RE = /^[a-z0-9_.]+$/;

const publicUser = (user) => ({
  _id: user._id,
  name: user.name,
  username: user.username,
  email: user.email,
  profileImage: user.profileImage,
  bio: user.bio,
  musicInterests: user.musicInterests,
  currentlyListening: user.currentlyListening,
});

export const registerUser = async (req, res) => {
  try {
    const { name, username, email, password } = req.body;

    if (!name || !username || !email || !password) {
      return res
        .status(400)
        .json({ message: "Name, username, email and password are required" });
    }

    if (!EMAIL_RE.test(email)) {
      return res.status(400).json({ message: "Please provide a valid email" });
    }

    if (!USERNAME_RE.test(username) || username.length < 3) {
      return res.status(400).json({
        message: "Username must be 3+ characters using letters, numbers, _ or .",
      });
    }

    if (password.length < 6) {
      return res
        .status(400)
        .json({ message: "Password must be at least 6 characters" });
    }

    const existing = await User.findOne({
      $or: [
        { email: email.toLowerCase() },
        { username: username.toLowerCase() },
      ],
    });
    if (existing) {
      const field =
        existing.email === email.toLowerCase() ? "email" : "username";
      return res.status(400).json({
        message:
          field === "email"
            ? "An account with this email already exists"
            : "That username is already taken",
      });
    }

    const user = await User.create({
      name,
      username,
      email,
      password,
      profileImage: "/avatars/avatar-0.svg",
    });

    res.status(201).json({
      ...publicUser(user),
      token: generateToken(user._id),
    });
  } catch (error) {
    if (error?.name === "ValidationError") {
      return res
        .status(400)
        .json({ message: Object.values(error.errors)[0]?.message });
    }
    res.status(500).json({ message: "Unable to register. Please try again." });
  }
};

export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "Email and password are required" });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    res.json({
      ...publicUser(user),
      token: generateToken(user._id),
    });
  } catch (error) {
    res.status(500).json({ message: "Unable to login. Please try again." });
  }
};

export const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("-password");
    res.json(publicUser(user));
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};
