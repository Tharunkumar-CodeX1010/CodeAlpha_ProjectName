import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Heart,
  MessageCircle,
  Bookmark,
  MoreHorizontal,
  Trash2,
  Headphones,
} from "lucide-react";
import postService from "../services/postService.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { usePlayer } from "../context/PlayerContext.jsx";
import Avatar from "./Avatar.jsx";
import MusicInlinePlayer from "./MusicInlinePlayer.jsx";
import Poll from "./Poll.jsx";
import CommentSection from "./CommentSection.jsx";
import { timeAgo } from "../utils/helpers.js";

const Hashtags = ({ content }) => {
  const parts = content.split(/(#[A-Za-z0-9_]+)/g);
  return (
    <>
      {parts.map((p, i) =>
        p.startsWith("#") ? (
          <Link key={i} to={`/hashtag/${p.slice(1)}`} className="hash">
            {p}
          </Link>
        ) : (
          <span key={i}>{p}</span>
        )
      )}
    </>
  );
};

const PostCard = ({ post, onDeleted, onLikeChange, compact = false }) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const { playTrack } = usePlayer();
  const [liked, setLiked] = useState(post.isLiked);
  const [likesCount, setLikesCount] = useState(post.likesCount);
  const [saved, setSaved] = useState(post.isSaved);
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [commentsCount, setCommentsCount] = useState(post.commentsCount || 0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const toggleLike = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const res = liked
        ? await postService.unlike(post._id)
        : await postService.like(post._id);
      setLiked(res.isLiked);
      setLikesCount(res.likesCount);
      onLikeChange?.(res);
    } catch (err) {
      toast(err?.response?.data?.message || "Unable to update like", "error");
    } finally {
      setBusy(false);
    }
  };

  const toggleSave = async () => {
    try {
      const res = saved
        ? await postService.unsave(post._id)
        : await postService.save(post._id);
      setSaved(res.isSaved);
      toast(
        res.isSaved
          ? "Saved to your collection"
          : "Removed from saved",
        res.isSaved ? "music" : "info"
      );
    } catch (err) {
      toast(err?.response?.data?.message || "Unable to save", "error");
    }
  };

  const removePost = async () => {
    if (!window.confirm("Delete this music moment?")) return;
    try {
      await postService.deletePost(post._id);
      toast("Post deleted");
      onDeleted?.(post._id);
    } catch (err) {
      toast("Unable to delete post", "error");
    }
  };

  const isOwn = user && post.author._id === user._id;

  return (
    <article className={`card post ${compact ? "post--compact" : ""}`}>
      <header className="post__head">
        <Link to={`/profile/${post.author.username}`} className="post__author">
          <Avatar src={post.author.profileImage} name={post.author.name} size={42} />
          <div className="post__author-meta">
            <strong className="post__name">{post.author.name}</strong>
            <span className="post__sub">
              @{post.author.username} · {timeAgo(post.createdAt)}
            </span>
          </div>
        </Link>

        {isOwn && (
          <div className="post__menu">
            <button
              className="icon-btn icon-btn--ghost"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="Post options"
            >
              <MoreHorizontal size={18} />
            </button>
            {menuOpen && (
              <div className="post__menu-drop">
                <button onClick={removePost}>
                  <Trash2 size={15} /> Delete post
                </button>
              </div>
            )}
          </div>
        )}
      </header>

      {post.content && (
        <p className="post__content">
          <Hashtags content={post.content} />
        </p>
      )}

      {post.image && (
        <img
          className="post__image"
          src={post.image}
          alt="Post attachment"
          loading="lazy"
        />
      )}

      {post.music && (
        <div className="post__music">
          <MusicInlinePlayer track={post.music} />
        </div>
      )}

      {post.poll && <Poll post={post} />}

      <footer className="post__actions">
        <button
          className={`post__action ${liked ? "post__action--liked" : ""}`}
          onClick={toggleLike}
          aria-label={liked ? "Unlike post" : "Like post"}
        >
          <Heart size={19} fill={liked ? "currentColor" : "none"} />
          <span>{likesCount > 0 ? likesCount : ""}</span>
        </button>
        <button
          className="post__action"
          onClick={() => setCommentsOpen((v) => !v)}
          aria-label="Comments"
        >
          <MessageCircle size={19} />
          <span>{commentsCount > 0 ? commentsCount : ""}</span>
        </button>
        <button
          className={`post__action ${saved ? "post__action--saved" : ""}`}
          onClick={toggleSave}
          aria-label={saved ? "Remove from saved" : "Save post"}
        >
          <Bookmark size={19} fill={saved ? "currentColor" : "none"} />
        </button>
        {post.music && (
          <span className="post__now" title="Music post">
            <Headphones size={15} />
          </span>
        )}
      </footer>

      {commentsOpen && (
        <CommentSection
          postId={post._id}
          onCountChange={setCommentsCount}
        />
      )}
    </article>
  );
};

export default PostCard;
