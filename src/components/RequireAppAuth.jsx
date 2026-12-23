import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { getSession, onAuthChange } from "../lib/appAuth";
import { isAppEnv } from "../lib/appEnv";

function NotInApp() {
  return (
    <div className="admin-login">
      <div className="admin-login-card">
        <h1 className="profile-name">Open in QuickTap App</h1>
        <p className="profile-bio">
          This area is only available inside the QuickTap mobile app.
          Scan your NFC card to open it.
        </p>
      </div>
    </div>
  );
}

export default function RequireAppAuth({ children }) {
  const [status, setStatus] = useState("loading"); // loading | ok | noauth | notapp

  useEffect(() => {
    if (!isAppEnv()) {
      setStatus("notapp");
      return;
    }

    let mounted = true;
    getSession()
      .then((session) => {
        if (mounted) setStatus(session ? "ok" : "noauth");
      })
      .catch(() => {
        if (mounted) setStatus("noauth");
      });

    const unsub = onAuthChange((session) => {
      if (!mounted) return;
      setStatus(session ? "ok" : "noauth");
    });

    return () => {
      mounted = false;
      unsub();
    };
  }, []);

  if (status === "loading") {
    return (
      <div className="admin-login">
        <div className="admin-login-card">
          <p className="profile-bio">Loading...</p>
        </div>
      </div>
    );
  }

  if (status === "notapp") return <NotInApp />;
  if (status === "noauth") return <Navigate to="/app/login" replace />;

  return children;
}