import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { claimOwnership } from "../lib/appAuth";

export default function AppClaim() {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [ok, setOk] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setOk("");

    const clean = code.trim().toUpperCase();
    if (clean.length < 6) {
      setError("Enter a valid activation code");
      return;
    }

    setLoading(true);
    try {
      const profile = await claimOwnership(clean);
      setOk(`Ownership activated for "${profile?.name || profile?.id}" ✅`);
      setTimeout(() => navigate("/app", { replace: true }), 1200);
    } catch (err) {
      const msg = err?.message || "Claim failed";
      if (msg.includes("invalid_code")) setError("Invalid activation code");
      else if (msg.includes("already_claimed_by_other"))
        setError("This code is already claimed by another account");
      else if (msg.includes("not_authenticated"))
        setError("Please login first");
      else setError(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="admin-login">
      <form className="admin-login-card" onSubmit={handleSubmit}>
        <h1 className="profile-name">Claim Ownership</h1>
        <p className="profile-bio">
          Enter the activation code you received from QuickTap Admin
        </p>

        <input
          className="admin-input"
          placeholder="e.g. 7F3K9A2B"
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          autoFocus
        />

        {error && <p className="admin-error">{error}</p>}
        {ok && <p className="profile-bio" style={{ color: "#4ade80" }}>{ok}</p>}

        <button className="admin-btn-primary" type="submit" disabled={loading}>
          {loading ? "Activating..." : "Activate Ownership"}
        </button>
      </form>
    </div>
  );
}