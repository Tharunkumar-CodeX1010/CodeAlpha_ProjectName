import { useState, useEffect, useCallback } from "react";
import { Bell, Heart, UserPlus, MessageCircle, Music2, CheckCheck } from "lucide-react";
import { Link, useOutletContext } from "react-router-dom";
import notificationService from "../services/notificationService.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import Avatar from "../components/Avatar.jsx";
import EmptyState from "../components/EmptyState.jsx";
import { timeAgo } from "../utils/helpers.js";

const TYPE_ICON = {
  like: Heart,
  follow: UserPlus,
  comment: MessageCircle,
  mention: MessageCircle,
  reply: MessageCircle,
  music: Music2,
};

const Notifications = () => {
  const [items, setItems] = useState(null);
  const { refreshUser } = useAuth();
  const { toast } = useToast();
  const { refreshUnread } = useOutletContext();

  const load = useCallback(async () => {
    try {
      setItems(await notificationService.getAll());
    } catch {
      setItems([]);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const markAll = async () => {
    try {
      await notificationService.markAllRead();
      setItems((prev) => prev.map((n) => ({ ...n, read: true })));
      await refreshUser();
      refreshUnread?.();
      toast("All notifications marked as read");
    } catch {
      toast("Unable to update notifications", "error");
    }
  };

  const open = async (n) => {
    if (!n.read) {
      setItems((prev) => prev.map((x) => (x._id === n._id ? { ...x, read: true } : x)));
      try {
        await notificationService.markRead(n._id);
        await refreshUser();
        refreshUnread?.();
      } catch {}
    }
  };

  const unread = (items || []).filter((n) => !n.read).length;

  return (
    <div className="page">
      <header className="page__head page__head--row">
        <div>
          <h1 className="page__title">
            <Bell size={22} /> Notifications
          </h1>
          {unread > 0 && <p className="page__sub">{unread} unread</p>}
        </div>
        {unread > 0 && (
          <button className="btn btn--small btn--ghost" onClick={markAll}>
            <CheckCheck size={15} /> Mark all read
          </button>
        )}
      </header>

      {items === null ? (
        <div className="skeleton-feed">
          {[1, 2, 3].map((i) => (
            <div className="skeleton-card" key={i}>
              <div className="skeleton-row">
                <span className="skeleton skeleton--circle" />
                <div>
                  <span className="skeleton skeleton--line" style={{ width: 180 }} />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="No notifications yet"
          subtitle="Likes, follows and replies will show up here."
        />
      ) : (
        <ul className="notif-list">
          {items.map((n) => {
            const Icon = TYPE_ICON[n.type] || Bell;
            return (
              <li
                key={n._id}
                className={`notif-item ${n.read ? "" : "notif-item--unread"}`}
                onClick={() => open(n)}
              >
                <Link
                  to={n.post ? `/post/${n.post}` : `/profile/${n.sender?.username}`}
                  className="notif-item__body"
                >
                  {n.sender ? (
                    <Avatar src={n.sender.profileImage} name={n.sender.name} size={44} />
                  ) : (
                    <span className="notif-item__icon">
                      <Icon size={18} />
                    </span>
                  )}
                  <div className="notif-item__content">
                    <p className="notif-item__text">{n.message}</p>
                    <span className="notif-item__time">{timeAgo(n.createdAt)}</span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

export default Notifications;
