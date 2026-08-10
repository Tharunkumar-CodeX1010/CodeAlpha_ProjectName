import { useState } from "react";
import { Link } from "react-router-dom";
import { UserPlus, UserCheck } from "lucide-react";
import Avatar from "./Avatar.jsx";
import userService from "../services/userService.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";

const FollowButton = ({ userId, initialFollowing = false, size = "sm" }) => {
  const { user, refreshUser } = useAuth();
  const { toast } = useToast();
  const [following, setFollowing] = useState(initialFollowing);
  const [busy, setBusy] = useState(false);

  if (!user || user._id === userId) return null;

  const toggle = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (busy) return;
    setBusy(true);
    try {
      if (following) {
        await userService.unfollow(userId);
        setFollowing(false);
        toast("Unfollowed");
      } else {
        await userService.follow(userId);
        setFollowing(true);
        toast("Followed successfully");
      }
      refreshUser().catch(() => {});
    } catch (err) {
      toast(err?.response?.data?.message || "Unable to update follow", "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      className={`btn btn--small ${following ? "btn--ghost" : "btn--primary"}`}
      onClick={toggle}
      disabled={busy}
      aria-label={following ? "Unfollow" : "Follow"}
    >
      {following ? <UserCheck size={14} /> : <UserPlus size={14} />}
      {following ? "Following" : "Follow"}
    </button>
  );
};

const UserRow = ({ user: u, following = false }) => {
  return (
    <div className="user-row">
      <Link to={`/profile/${u.username}`} className="user-row__link">
        <Avatar src={u.profileImage} name={u.name} size={44} />
        <div className="user-row__meta">
          <strong className="user-row__name">{u.name}</strong>
          <span className="user-row__sub">@{u.username}</span>
          {u.musicInterests?.length > 0 && (
            <span className="user-row__interests">
              {u.musicInterests.slice(0, 3).join(" · ")}
            </span>
          )}
        </div>
      </Link>
      <FollowButton userId={u._id} initialFollowing={following} />
    </div>
  );
};

export default UserRow;
export { FollowButton };
