import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getSession, signOut } from "../lib/appAuth";
import { supabase } from "../lib/supabase";

export default function AppHome() {
  const [email, setEmail] = useState("");
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  async function loadOwned(userEmail) {
    setLoading(true);
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .ilike("owner_email", userEmail)
      .order("created_at", { ascending: false });

    if (!error) setProfiles(data || []);
    setLoading(false);
  }

  useEffect(() => {
    getSession().then((s) => {
      const em = s?.user?.email || "";
      setEmail(em);
      if (em) loadOwned(em);
      else setLoading(false);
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
          <h1 className="admin-title">My Profiles</h1>
          <p className="admin-subtitle">{email}</p>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <Link to="/app/favorites" className="admin-btn-ghost">♥ Favorites</Link>
          <Link to="/app/claim" className="admin-btn-primary">+ Claim Code</Link>
          <button className="admin-btn-ghost danger" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </div>

      <div className="admin-list">
        <h2 className="admin-section-title">
          Owned Profiles ({profiles.length})
        </h2>

        {loading ? (
          <p className="admin-subtitle">Loading...</p>
        ) : profiles.length === 0 ? (
          <p className="admin-subtitle">
            You don't own any profile yet. Use "Claim Code" to activate one.
          </p>
        ) : (
          <div className="admin-table">
            {profiles.map((p) => (
              <div key={p.id} className="admin-row">
                <div className="admin-row-main">
                  {p.avatar ? (
                    <img src={p.avatar} alt="" className="admin-row-avatar" />
                  ) : (
                    <div className="admin-row-avatar fallback">
                      {p.name?.[0]?.toUpperCase() || "?"}
                    </div>
                  )}
                  <div>
                    <div className="admin-row-name">{p.name || p.id}</div>
                    <div className="admin-row-id">
                      /{p.type}/{p.id}
                    </div>
                  </div>
                </div>

                <div className="admin-row-actions">
                  <a
                    href={`/${p.type}/${p.id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="admin-btn-ghost"
                  >
                    View
                  </a>
                  <Link
                    to={`/app/edit/${p.id}`}
                    className="admin-btn-ghost"
                  >
                    Edit
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}