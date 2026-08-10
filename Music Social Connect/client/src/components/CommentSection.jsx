import { useState, useEffect } from "react";
import { Trash2, MessageCircle } from "lucide-react";
import { Link } from "react-router-dom";
import commentService from "../services/commentService.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import Avatar from "./Avatar.jsx";
import Spinner from "./Spinner.jsx";
import { timeAgo } from "../utils/helpers.js";

const CommentSection = ({ postId, onCountChange }) => {
  const [comments, setComments] = useState(null);
  const [text, setText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    commentService
      .getComments(postId)
      .then(setComments)
      .catch(() => setComments([]));
  }, [postId]);

  const submit = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    setSubmitting(true);
    try {
      const comment = await commentService.addComment(postId, text.trim());
      setComments((prev) => [...(prev || []), comment]);
      setText("");
      onCountChange?.((c) => (c || 0) + 1);
      toast("Comment added");
    } catch (err) {
      toast(err?.response?.data?.message || "Unable to add comment", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const remove = async (comment) => {
    try {
      await commentService.deleteComment(comment._id);
      setComments((prev) => prev.filter((c) => c._id !== comment._id));
      onCountChange?.((c) => Math.max(0, (c || 0) - 1));
      toast("Comment deleted");
    } catch (err) {
      toast("Unable to delete comment", "error");
    }
  };

  return (
    <div className="comments">
      {comments === null ? (
        <div className="comments__loading">
          <Spinner size={16} label="Loading comments" />
        </div>
      ) : comments.length > 0 ? (
        <ul className="comments__list">
          {comments.map((c) => (
            <li className="comment" key={c._id}>
              <Link to={`/profile/${c.author.username}`}>
                <Avatar src={c.author.profileImage} name={c.author.name} size={32} />
              </Link>
              <div className="comment__body">
                <div className="comment__head">
                  <Link to={`/profile/${c.author.username}`} className="comment__name">
                    {c.author.name}
                  </Link>
                  <span className="comment__time">{timeAgo(c.createdAt)}</span>
                </div>
                <p className="comment__text">{c.content}</p>
              </div>
              {user && c.author._id === user._id && (
                <button
                  className="icon-btn icon-btn--ghost comment__delete"
                  onClick={() => remove(c)}
                  aria-label="Delete comment"
                >
                  <Trash2 size={14} />
                </button>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="comments__empty">
          <MessageCircle size={14} /> Start the conversation.
        </p>
      )}

      <form className="comments__form" onSubmit={submit}>
        <Avatar src={user?.profileImage} name={user?.name} size={30} />
        <input
          type="text"
          className="input comments__input"
          placeholder="Add a comment…"
          value={text}
          maxLength={500}
          onChange={(e) => setText(e.target.value)}
        />
        <button
          className="btn btn--small"
          type="submit"
          disabled={!text.trim() || submitting}
        >
          {submitting ? "…" : "Post"}
        </button>
      </form>
    </div>
  );
};

export default CommentSection;
