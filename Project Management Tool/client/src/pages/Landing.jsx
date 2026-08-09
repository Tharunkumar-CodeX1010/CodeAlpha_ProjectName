import { Link, useNavigate } from "react-router-dom";
import {
  KanbanSquare,
  FolderKanban,
  ListTodo,
  MessageSquare,
  ArrowRight,
  ShieldCheck,
  Layers,
} from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";

const Landing = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleGetStarted = () => {
    navigate(user ? "/dashboard" : "/register");
  };

  const features = [
    {
      icon: FolderKanban,
      title: "Project Boards",
      text: "Organize work with simple Kanban boards for every project.",
    },
    {
      icon: ListTodo,
      title: "Task Management",
      text: "Create, assign and track tasks with priorities and due dates.",
    },
    {
      icon: MessageSquare,
      title: "Team Comments",
      text: "Discuss tasks with your team right where the work happens.",
    },
  ];

  return (
    <div className="landing">
      <header className="landing-header">
        <div className="container">
          <div className="landing-nav">
            <div className="brand">
              <span className="brand-icon">
                <KanbanSquare size={24} />
              </span>
              <span className="brand-name">TaskFlow</span>
            </div>
            <nav className="landing-nav-links">
              {user ? (
                <Link to="/dashboard" className="btn btn-primary">
                  Go to Dashboard
                </Link>
              ) : (
                <>
                  <Link to="/login" className="btn btn-secondary">
                    Login
                  </Link>
                  <Link to="/register" className="btn btn-primary">
                    Get Started
                  </Link>
                </>
              )}
            </nav>
          </div>
        </div>
      </header>

      <section className="landing-hero">
        <div className="container">
          <div className="hero-content">
            <span className="hero-badge">
              <ShieldCheck size={14} /> Simple project management
            </span>
            <h1>
              Plan. Organize. <span className="accent">Achieve.</span>
            </h1>
            <p className="hero-sub">
              TaskFlow is a clean, simple project management tool to create
              projects, assign tasks, and keep your team on track.
            </p>
            <div className="hero-actions">
              <button className="btn btn-primary btn-lg" onClick={handleGetStarted}>
                Get Started <ArrowRight size={18} />
              </button>
              {!user && (
                <Link to="/login" className="btn btn-secondary btn-lg">
                  Login
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="landing-features">
        <div className="container">
          <div className="feature-grid">
            {features.map((f) => (
              <div className="feature-card" key={f.title}>
                <div className="feature-icon">
                  <f.icon size={22} />
                </div>
                <h3>{f.title}</h3>
                <p>{f.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="landing-cta">
        <div className="container">
          <div className="cta-card">
            <Layers size={28} />
            <h2>Start organizing your work today</h2>
            <p>Create your first project in under a minute.</p>
            <button className="btn btn-primary btn-lg" onClick={handleGetStarted}>
              {user ? "Go to Dashboard" : "Create Free Account"}
            </button>
          </div>
        </div>
      </section>

      <footer className="landing-footer">
        <div className="container">
          <span className="brand-name">TaskFlow</span>
          <span className="footer-tagline">Plan. Organize. Achieve.</span>
          <span className="footer-copy">
            &copy; {new Date().getFullYear()} TaskFlow
          </span>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
