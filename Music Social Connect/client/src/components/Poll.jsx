import { useToast } from "../context/ToastContext.jsx";
import postService from "../services/postService.js";

const Poll = ({ post }) => {
  const { toast } = useToast();
  const poll = post.pollResult || {
    totalVotes: 0,
    votedOption: -1,
    options: (post.poll?.options || []).map((o) => ({ text: o.text, votes: 0 })),
  };

  const handleVote = async (optionIndex) => {
    try {
      await postService.vote(post._id, optionIndex);
      toast("Vote recorded");
    } catch (err) {
      toast(err?.response?.data?.message || "Unable to vote", "error");
    }
  };

  const total = poll.totalVotes || 0;

  return (
    <div className="poll">
      <strong className="poll__question">{post.poll?.question}</strong>
      <div className="poll__options">
        {poll.options.map((opt, i) => {
          const pct = total ? Math.round((opt.votes / total) * 100) : 0;
          const isChosen = poll.votedOption === i;
          return (
            <button
              key={i}
              className={`poll__option ${isChosen ? "poll__option--chosen" : ""}`}
              onClick={() => handleVote(i)}
              disabled={poll.votedOption !== -1}
              aria-label={`Vote for ${opt.text}`}
            >
              <span className="poll__bar" style={{ width: `${pct}%` }} />
              <span className="poll__text">{opt.text}</span>
              {poll.votedOption !== -1 && (
                <span className="poll__pct">{pct}%</span>
              )}
            </button>
          );
        })}
      </div>
      <span className="poll__meta">{total} {total === 1 ? "vote" : "votes"}</span>
    </div>
  );
};

export default Poll;
