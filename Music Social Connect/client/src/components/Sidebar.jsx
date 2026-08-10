import { NavLink, Link, useNavigate } from "react-router-dom";
import {
  Home,
  Compass,
  SquarePen,
  Disc3,
  Bookmark,
  User,
  Search,
  Bell,
  LogOut,
} from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import Avatar from "./Avatar.jsx";

const NavItem = ({ to, icon: Icon, label, badge, end = false }) => (
  <NavLink
    to={to}
    end={end}
    className={({ isActive }) => `nav-item ${isActive ? "nav-item--active" : ""}`}
  >
    <Icon size={21} strokeWidth={2} />
    <span className="nav-item__label">{label}</span>
    {badge > 0 && <span className="nav-item__badge">{badge > 9 ? "9+" : badge}</span>}
  </NavLink>
);

const Sidebar = ({ unreadCount, onCompose }) => {
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast("Logged out");
    navigate("/");
  };

  return (
    <aside className="sidebar">
      <Link to="/home" className="brand">
        <span className="brand__mark">
          <Disc3 size={22} strokeWidth={1.8} />
        </span>
        <span className="brand__text">CONNECTLY</span>
      </Link>

      <nav className="nav" aria-label="Main">
        <NavItem to="/home" icon={Home} label="Home" end />
        <NavItem to="/discover" icon={Compass} label="Discover" />
        <NavItem to="/search" icon={Search} label="Search" />
        <NavItem to="/notifications" icon={Bell} label="Notifications" badge={unreadCount} />
        <NavItem to="/music" icon={Disc3} label="Music" />
        <NavItem to="/saved" icon={Bookmark} label="Saved" />
        {user && (
          <NavItem
            to={`/profile/${user.username}`}
            icon={User}
            label="Profile"
          />
        )}
      </nav>

      <button className="btn btn--compose" onClick={onCompose}>
        <SquarePen size={17} /> Create Moment
      </button>

      {user && (
        <div className="sidebar__user">
          <Link to={`/profile/${user.username}`} className="sidebar__user-link">
            <Avatar src={user.profileImage} name={user.name} size={38} />
            <div className="sidebar__user-meta">
              <strong>{user.name}</strong>
              <span>@{user.username}</span>
            </div>
          </Link>
          <button
            className="icon-btn icon-btn--ghost"
            onClick={handleLogout}
            aria-label="Log out"
            title="Log out"
          >
            <LogOut size={18} />
          </button>
        </div>
      )}
    </aside>
  );
};

export default Sidebar;
