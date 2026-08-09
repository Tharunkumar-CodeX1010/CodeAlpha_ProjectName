import { useState } from "react";
import { Send, Trash2 } from "lucide-react";
import { formatDateTime, getInitials } from "../utils/helpers.js";

const CommentSection = ({
  comments,
  currentUserId,
  onAdd,
  onDelete,
  loading,
}) => {
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!text.trim()) {
      setError("Write a comment first");
      return;
    }
    setError("");
    setSending(true);
    try {
      await onAdd(text.trim());
      setText("");
    } catch {
      setText("");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="comments-section">
      <h4>Comments ({comments.length})</h4>

      <div className="comments-list">
        {comments.length === 0 ? (
          <p className="comments-empty">No comments yet. Start the conversation.</p>
        ) : (
          comments.map((c) => (
            <div className="comment" key={c._id}>
              <div className="avatar avatar-sm">
                {getInitials(c.user?.name)}
              </div>
              <div className="comment-body">
                <div className="comment-meta">
                  <span className="comment-author">{c.user?.name}</span>
                  <span className="comment-time">{formatDateTime(c.createdAt)}</span>
                </div>
                <p className="comment-text">{c.text}</p>
              </div>
              {c.user?._id === currentUserId && (
                <button
                  className="icon-btn comment-delete"
                  onClick={() => onDelete(c._id)}
                  aria-label="Delete comment"
                  title="Delete comment"
                >
                  <Trash2 size={15} />
                </button>
              )}
            </div>
          ))
        )}
      </div>

      <form className="comment-form" onSubmit={handleSubmit}>
        <input
          type="text"
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            if (error) setError("");
          }}
          placeholder="Write a comment..."
        />
        <button
          type="submit"
          className="btn btn-primary"
          disabled={sending || loading}
        >
          {sending ? <span className="btn-loading">...</span> : <Send size={16} />}
        </button>
      </form>
      {error && <span className="field-error">{error}</span>}
    </div>
  );
};

export default CommentSection;
