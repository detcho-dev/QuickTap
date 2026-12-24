import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { signIn, getSession } from "../lib/appAuth";
import { isAppEnv } from "../lib/appEnv";
import OpenInApp from "../components/OpenInApp";
import { supabase } from "../lib/supabase";
import { toast } from "../lib/toast";

export default function AppLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const appReady = isAppEnv();

  useEffect(() => {
    if (!appReady) return <OpenInApp />;
    getSession().then((s) => {
      if (s) navigate("/app", { replace: true });
    });
  }, [appReady, navigate]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
  
    // مهم جداً: مسح أي جلسة سابقة قبل تسجيل الدخول
    await supabase.auth.signOut();
  
    setLoading(true);
    try {
      await signIn(email, password);
      toast.success("Welcome back!");
      navigate("/app", { replace: true });
    } catch (err) {
      setError(err?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  }

  if (!appReady) {
    return (
      <div className="admin-login">
        <div className="admin-login-card">
          <h1 className="profile-name">Open in QuickTap App</h1>
          <p className="profile-bio">
            Login is available inside the QuickTap mobile app only.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-login">
      <form className="admin-login-card" onSubmit={handleSubmit}>
        <h1 className="profile-name">Login</h1>
        <p className="profile-bio">Sign in to manage your profile</p>

        <input
          type="email"
          className="admin-input"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoFocus
          autoComplete="email"
        />

        <input
          type="password"
          className="admin-input"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="current-password"
        />

        {error && <p className="admin-error">{error}</p>}

        <button
          type="submit"
          className="admin-btn-primary"
          disabled={loading}
        >
          {loading ? "Signing in..." : "Login"}
        </button>

        <p className="profile-bio" style={{ marginTop: 12 }}>
          Don't have an account?{" "}
          <Link to="/app/register" style={{ color: "#7C6CF8" }}>
            Register
          </Link>
        </p>
      </form>
    </div>
  );
}