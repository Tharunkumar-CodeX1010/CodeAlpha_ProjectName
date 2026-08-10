import { useState, useEffect, useRef } from "react";
import {
  Image as ImageIcon,
  Music2,
  Hash,
  BarChart2,
  X,
  Sparkles,
  Play,
  Pause,
} from "lucide-react";
import Modal from "./Modal.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { usePlayer } from "../context/PlayerContext.jsx";
import postService from "../services/postService.js";
import musicService from "../services/musicService.js";
import { formatTime } from "../utils/helpers.js";

const SUGGESTED_TAGS = [
  "LoFi",
  "HipHop",
  "IndianMusic",
  "Rock",
  "Indie",
  "NightVibes",
  "Jazz",
  "Synthwave",
  "Morning",
  "DevLife",
];

const PostComposer = ({ onClose, onCreated }) => {
  const { toast } = useToast();
  const { playTrack, currentTrack, isPlaying, toggle } = usePlayer();
  const [content, setContent] = useState("");
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [music, setMusic] = useState(null);
  const [library, setLibrary] = useState([]);
  const [showMusic, setShowMusic] = useState(false);
  const [showPoll, setShowPoll] = useState(false);
  const [pollQuestion, setPollQuestion] = useState("");
  const [pollOptions, setPollOptions] = useState(["", ""]);
  const [submitting, setSubmitting] = useState(false);
  const fileRef = useRef(null);

  useEffect(() => {
    musicService.getAll().then(setLibrary).catch(() => setLibrary([]));
  }, []);

  const pickImage = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast("Image must be under 5MB", "error");
      return;
    }
    setImage(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const insertTag = (tag) => {
    setContent((c) => `${c.trimEnd()} #${tag} `);
  };

  const togglePollOption = (i) => {
    if (pollOptions[i]) setPollOptions((o) => o.filter((_, idx) => idx !== i));
  };

  const submit = async () => {
    if (!content.trim() && !music && !image && !(showPoll && pollQuestion)) {
      toast("Write something, add music, or attach a file", "error");
      return;
    }
    setSubmitting(true);
    try {
      const payload = {
        content,
        music: music || undefined,
      };
      if (showPoll && pollQuestion.trim()) {
        payload.poll = {
          question: pollQuestion.trim(),
          options: pollOptions.map((o) => o.trim()).filter(Boolean),
        };
      }
      const post = image
        ? await postService.createPostWithImage(image, payload)
        : await postService.createPost(payload);
      toast("Post published");
      onCreated?.(post);
      onClose?.();
    } catch (err) {
      toast(err?.response?.data?.message || "Unable to publish post", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const toggleTrackPlay = (track) => {
    if (currentTrack?._id === track._id) toggle();
    else playTrack(track);
  };

  return (
    <Modal
      title="Create Music Moment"
      onClose={onClose}
      size="lg"
      footer={
        <button
          className="btn btn--primary"
          onClick={submit}
          disabled={submitting}
        >
          {submitting ? "Publishing…" : "Share Moment"}
        </button>
      }
    >
      <div className="composer">
        <textarea
          className="composer__textarea"
          placeholder="What's on your mind? Drop a music moment…"
          value={content}
          maxLength={1000}
          onChange={(e) => setContent(e.target.value)}
          rows={3}
        />
        <div className="composer__meta">
          <span className="composer__count">{content.length}/1000</span>
        </div>

        {imagePreview && (
          <div className="composer__preview">
            <img src={imagePreview} alt="Preview" />
            <button
              className="icon-btn composer__preview-remove"
              onClick={() => {
                setImage(null);
                setImagePreview("");
              }}
              aria-label="Remove image"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {music && (
          <div className="composer__track composer__track--selected">
            <img src={music.coverImage} alt={music.title} />
            <div>
              <strong>{music.title}</strong>
              <span>{music.artist} · {music.genre}</span>
            </div>
            <button
              className="icon-btn icon-btn--solid"
              onClick={() => toggleTrackPlay(music)}
              aria-label="Preview track"
            >
              {currentTrack?._id === music._id && isPlaying ? (
                <Pause size={16} />
              ) : (
                <Play size={16} />
              )}
            </button>
            <button
              className="icon-btn icon-btn--ghost"
              onClick={() => setMusic(null)}
              aria-label="Remove track"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {showPoll && (
          <div className="composer__poll">
            <input
              className="input"
              placeholder="Poll question (e.g. Which genre are you listening to most?)"
              value={pollQuestion}
              maxLength={200}
              onChange={(e) => setPollQuestion(e.target.value)}
            />
            {pollOptions.map((opt, i) => (
              <div className="composer__poll-row" key={i}>
                <input
                  className="input"
                  placeholder={`Option ${i + 1}`}
                  value={opt}
                  maxLength={80}
                  onChange={(e) =>
                    setPollOptions((o) => o.map((x, idx) => (idx === i ? e.target.value : x)))
                  }
                />
                <button
                  className="icon-btn icon-btn--ghost"
                  onClick={() => togglePollOption(i)}
                  disabled={pollOptions.length <= 2}
                  aria-label="Remove option"
                >
                  <X size={14} />
                </button>
              </div>
            ))}
            {pollOptions.length < 6 && (
              <button
                className="btn btn--small btn--ghost"
                onClick={() => setPollOptions((o) => [...o, ""])}
              >
                + Add option
              </button>
            )}
          </div>
        )}

        <div className="composer__tags">
          <span className="composer__tags-label">
            <Sparkles size={13} /> Hashtags
          </span>
          <div className="composer__tags-list">
            {SUGGESTED_TAGS.map((t) => (
              <button
                key={t}
                className="chip"
                onClick={() => insertTag(t)}
                type="button"
              >
                #{t}
              </button>
            ))}
          </div>
        </div>

        <div className="composer__tools">
          <button className="tool-btn" onClick={() => fileRef.current?.click()}>
            <ImageIcon size={18} /> Add Image
          </button>
          <button className="tool-btn" onClick={() => setShowMusic((v) => !v)}>
            <Music2 size={18} /> Add Music
          </button>
          <button
            className="tool-btn"
            onClick={() => setShowPoll((v) => !v)}
            disabled={music || showPoll}
          >
            <BarChart2 size={18} /> Add Poll
          </button>
          <span className="tool-btn tool-btn--static">
            <Hash size={18} /> Add Hashtag
          </span>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            hidden
            onChange={pickImage}
          />
        </div>

        {showMusic && (
          <div className="composer__library">
            <strong className="composer__library-title">Pick a track from the library</strong>
            <ul>
              {library.map((t) => (
                <li key={t._id}>
                  <button
                    className={`composer__track ${music?._id === t._id ? "composer__track--selected" : ""}`}
                    onClick={() => {
                      setMusic(t);
                      setShowMusic(false);
                    }}
                  >
                    <img src={t.coverImage} alt={t.title} />
                    <div>
                      <strong>{t.title}</strong>
                      <span>{t.artist} · {formatTime(t.duration)}</span>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </Modal>
  );
};

export default PostComposer;
