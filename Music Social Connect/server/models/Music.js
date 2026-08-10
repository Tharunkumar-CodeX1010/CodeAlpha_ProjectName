import mongoose from "mongoose";

const trackSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  artist: { type: String, required: true, trim: true },
  coverImage: { type: String, default: "" },
  audioUrl: { type: String, required: true },
  duration: { type: Number, default: 0 },
  genre: { type: String, default: "" },
});

const Music = mongoose.model("Music", trackSchema);
export default Music;
