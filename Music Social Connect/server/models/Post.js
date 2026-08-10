import mongoose from "mongoose";

const musicSchema = new mongoose.Schema({
  title: { type: String, default: "" },
  artist: { type: String, default: "" },
  coverImage: { type: String, default: "" },
  audioUrl: { type: String, default: "" },
  duration: { type: Number, default: 0 },
  genre: { type: String, default: "" },
});

const pollSchema = new mongoose.Schema(
  {
    question: {
      type: String,
      required: [true, "Poll question is required"],
      trim: true,
      maxlength: [200, "Poll question cannot exceed 200 characters"],
    },
    options: [
      {
        text: {
          type: String,
          required: true,
          trim: true,
          maxlength: [80, "Option cannot exceed 80 characters"],
        },
        votes: [
          {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
          },
        ],
      },
    ],
  },
  { _id: false }
);

const postSchema = new mongoose.Schema(
  {
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    content: {
      type: String,
      trim: true,
      maxlength: [1000, "Post cannot exceed 1000 characters"],
      validate: {
        validator: function (value) {
          return Boolean(value && value.trim()) || Boolean(this.music);
        },
        message: "Post cannot be empty",
      },
    },
    image: {
      type: String,
      default: "",
    },
    music: {
      type: musicSchema,
      default: null,
    },
    hashtags: {
      type: [String],
      default: [],
    },
    likes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
    savedBy: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
    poll: {
      type: pollSchema,
      default: null,
    },
  },
  { timestamps: true }
);

postSchema.index({ hashtags: 1 });
postSchema.index({ createdAt: -1 });

const Post = mongoose.model("Post", postSchema);
export default Post;
