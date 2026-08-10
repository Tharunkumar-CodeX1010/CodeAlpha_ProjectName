import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Disc3 } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { getErrorMessage } from "../utils/helpers.js";

const Login = () => {
  const { login } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const from = location.state?.from || "/home";

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await login(form);
      toast("Welcome back");
      navigate(from, { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, "Unable to log in"));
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
          <p>“The right song at the right moment is a kind of magic.”</p>
          <cite>— welcome back to your sound</cite>
        </blockquote>
      </div>

      <div className="auth-page__main">
        <div className="auth-card">
          <h1 className="auth-card__title">Sign in</h1>
          <p className="auth-card__sub">Pick up where you left off.</p>

          <form onSubmit={submit} className="form">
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
            <label className="field">
              <span>Password</span>
              <input
                type="password"
                className="input"
                placeholder="••••••••"
                value={form.password}
                required
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
            </label>

            {error && <p className="form-error">{error}</p>}

            <button className="btn btn--primary btn--block" disabled={busy}>
              {busy ? "Signing in…" : "Sign in"}
            </button>
          </form>

          <p className="auth-card__switch">
            New to Connectly? <Link to="/register">Join Connectly</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
