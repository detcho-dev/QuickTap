import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getSession, signOut } from "../lib/appAuth";

export default function AppHome() {
  const [email, setEmail] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    getSession().then((s) => {
      setEmail(s?.user?.email || "");
    });
  }, []);

  async function handleLogout() {
    await signOut();
    navigate("/app/login", { replace: true });
  }

  return (
    <div className="admin-page">
      <div className="admin-header">
        <div>
          <h1 className="admin-title">My Account</h1>
          <p className="admin-subtitle">{email}</p>
        </div>
        <button
          className="admin-btn-ghost danger"
          onClick={handleLogout}
        >
          Logout
        </button>
      </div>

      <div className="admin-list">
        <h2 className="admin-section-title">Next steps</h2>
        <p className="admin-subtitle">
          Claim ownership and profile management will be added in the next step.
        </p>
      </div>
    </div>
  );
}