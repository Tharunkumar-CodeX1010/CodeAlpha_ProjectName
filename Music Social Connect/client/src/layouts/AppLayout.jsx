import { useState, useEffect } from "react";
import { Outlet, NavLink, Link } from "react-router-dom";
import { Home, Compass, SquarePen, Disc3, Bookmark, User, Search, Bell, Flame } from "lucide-react";
import Sidebar from "../components/Sidebar.jsx";
import PlayerControls from "../components/PlayerControls.jsx";
import PostComposer from "../components/PostComposer.jsx";
import { usePlayer } from "../context/PlayerContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import notificationService from "../services/notificationService.js";
import musicService from "../services/musicService.js";
import { useToast } from "../context/ToastContext.jsx";

const TrendingPanel = () => {
  const [tags, setTags] = useState([]);

  useEffect(() => {
    musicService.getTrendingHashtags().then(setTags).catch(() => setTags([]));
  }, []);

  return (
    <aside className="rail">
      <div className="rail__card">
        <h3 className="rail__title">
          <Flame size={16} /> Trending hashtags
        </h3>
        {tags.length === 0 ? (
          <p className="rail__empty">Nothing trending yet. Start the wave.</p>
        ) : (
          <ul className="rail__tags">
            {tags.map((t) => (
              <li key={t.tag}>
                <Link to={`/hashtag/${t.tag}`} className="rail__tag">
                  <span className="rail__tag-name">#{t.tag}</span>
                  <span className="rail__tag-count">{t.count} {t.count === 1 ? "post" : "posts"}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="rail__card rail__card--quote">
        <p>“Music is how we connect.”</p>
      </div>
    </aside>
  );
};

const MobileNav = ({ onCompose }) => {
  const { user } = useAuth();
  const item = (to, Icon, label, end = false) => (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) => `mnav__item ${isActive ? "mnav__item--active" : ""}`}
    >
      <Icon size={20} />
      <span>{label}</span>
    </NavLink>
  );

  return (
    <nav className="mnav" aria-label="Mobile navigation">
      {item("/home", Home, "Home", true)}
      {item("/discover", Compass, "Discover")}
      <button className="mnav__compose" onClick={onCompose} aria-label="Create post">
        <SquarePen size={22} />
      </button>
      {item("/music", Disc3, "Music")}
      {user && item(`/profile/${user.username}`, User, "Me")}
    </nav>
  );
};

const AppLayout = () => {
  const { currentTrack } = usePlayer();
  const { toast } = useToast();
  const [composerOpen, setComposerOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    notificationService
      .getUnreadCount()
      .then((d) => setUnreadCount(d.count))
      .catch(() => {});
  }, []);

  const handleComposed = (post) => {
    toast("Your music moment is live");
  };

  return (
    <div className="app-shell">
      <Sidebar unreadCount={unreadCount} onCompose={() => setComposerOpen(true)} />

      <main className="app-main">
        <div className="app-main__inner">
          <Outlet
            context={{
              refreshUnread: () =>
                notificationService
                  .getUnreadCount()
                  .then((d) => setUnreadCount(d.count))
                  .catch(() => {}),
            }}
          />
        </div>      </main>

      <TrendingPanel />

      {currentTrack && (
        <div className="player-bar">
          <div className="player-bar__desktop">
            <PlayerControls />
          </div>
          <div className="player-bar__mobile">
            <PlayerControls compact />
          </div>
        </div>
      )}

      <MobileNav onCompose={() => setComposerOpen(true)} />

      {composerOpen && (
        <PostComposer
          onClose={() => setComposerOpen(false)}
          onCreated={handleComposed}
        />
      )}
    </div>
  );
};

export default AppLayout;
