import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Disc3 } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { getErrorMessage } from "../utils/helpers.js";

const GENRES = [
  "Lo-Fi", "Rock", "Hip-Hop", "Indian", "Indie",
  "Classical", "Pop", "Jazz", "Synthwave",
];

const Register = () => {
  const { register } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    username: "",
    email: "",
    password: "",
    confirm: "",
    interests: [],
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const toggleGenre = (g) =>
    setForm((f) => ({
      ...f,
      interests: f.interests.includes(g)
        ? f.interests.filter((x) => x !== g)
        : [...f.interests, g],
    }));

  const submit = async (e) => {
    e.preventDefault();
    setError("");

    if (form.password !== form.confirm) {
      setError("Passwords do not match");
      return;
    }

    setBusy(true);
    try {
      await register({
        name: form.name,
        username: form.username,
        email: form.email,
        password: form.password,
      });
      toast("Welcome to Connectly");
      navigate("/home", { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, "Unable to create account"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-page__aside">
        <Link to="/" className="brand brand--light">
          <span className="brand__mark">
            <Disc3 size={22} />
          </span>
          <span className="brand__text">CONNECTLY</span>
        </Link>
        <blockquote className="auth-page__quote">
          <p>“Build a profile that sounds exactly like you.”</p>
          <cite>— your musical identity starts here</cite>
        </blockquote>
      </div>

      <div className="auth-page__main">
        <div className="auth-card auth-card--wide">
          <h1 className="auth-card__title">Join Connectly</h1>
          <p className="auth-card__sub">Find your sound. Find your people.</p>

          <form onSubmit={submit} className="form">
            <div className="form-grid">
              <label className="field">
                <span>Name</span>
                <input
                  type="text"
                  className="input"
                  placeholder="Maya Iyer"
                  value={form.name}
                  required
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </label>
              <label className="field">
                <span>Username</span>
                <input
                  type="text"
                  className="input"
                  placeholder="maya"
                  value={form.username}
                  required
                  minLength={3}
                  maxLength={30}
                  onChange={(e) =>
                    setForm({ ...form, username: e.target.value.toLowerCase().replace(/\s/g, "") })
                  }
                />
              </label>
            </div>

            <label className="field">
              <span>Email</span>
              <input
                type="email"
                className="input"
                placeholder="you@example.com"
                value={form.email}
                required
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </label>

            <div className="form-grid">
              <label className="field">
                <span>Password</span>
                <input
                  type="password"
                  className="input"
                  placeholder="At least 6 characters"
                  value={form.password}
                  required
                  minLength={6}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                />
              </label>
              <label className="field">
                <span>Confirm password</span>
                <input
                  type="password"
                  className="input"
                  placeholder="Repeat password"
                  value={form.confirm}
                  required
                  onChange={(e) => setForm({ ...form, confirm: e.target.value })}
                />
              </label>
            </div>

            <div className="field">
              <span>Music interests <em>(optional)</em></span>
              <div className="genre-picker">
                {GENRES.map((g) => (
                  <button
                    key={g}
                    type="button"
                    className={`chip ${form.interests.includes(g) ? "chip--active" : ""}`}
                    onClick={() => toggleGenre(g)}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>

            {error && <p className="form-error">{error}</p>}

            <button className="btn btn--primary btn--block" disabled={busy}>
              {busy ? "Creating account…" : "Join Connectly"}
            </button>
          </form>

          <p className="auth-card__switch">
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
