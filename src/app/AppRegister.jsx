import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { signUp } from "../lib/appAuth";
import { isAppEnv } from "../lib/appEnv";

export default function AppRegister() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const appReady = isAppEnv();

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password || !confirm) {
      setError("All fields are required");
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setError("Invalid email address");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match");
      return;
    }

    setLoading(true);
    try {
      const data = await signUp(email, password);

      // لو Confirm email لسه مفعل في Supabase، مش هيرجع session
      if (!data?.session) {
        setError(
          "Account created, but email confirmation is enabled in Supabase. Disable 'Confirm email' to allow instant login.",
        );
        return;
      }

      navigate("/app", { replace: true });
    } catch (err) {
      setError(err?.message || "Registration failed");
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
            Registration is available inside the QuickTap mobile app only.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-login">
      <form className="admin-login-card" onSubmit={handleSubmit}>
        <h1 className="profile-name">Create Account</h1>
        <p className="profile-bio">Register to claim and manage profiles</p>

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
          placeholder="Password (min 6 chars)"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="new-password"
        />

        <input
          type="password"
          className="admin-input"
          placeholder="Confirm Password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          autoComplete="new-password"
        />

        {error && <p className="admin-error">{error}</p>}

        <button
          type="submit"
          className="admin-btn-primary"
          disabled={loading}
        >
          {loading ? "Creating..." : "Register"}
        </button>

        <p className="profile-bio" style={{ marginTop: 12 }}>
          Already have an account?{" "}
          <Link to="/app/login" style={{ color: "#7C6CF8" }}>
            Login
          </Link>
        </p>
      </form>
    </div>
  );
}