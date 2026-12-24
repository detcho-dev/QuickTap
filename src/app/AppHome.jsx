import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { getSession, signOut } from "../lib/appAuth";
import { supabase } from "../lib/supabase";
import { getFavorites, removeFavorite } from "../lib/favorites";
import { toast } from "../lib/toast";

const TABS = [
  { key: "profiles", label: "Profiles" },
  { key: "favorites", label: "Favorites" },
  { key: "account", label: "Account" },
];

export default function AppHome() {
  const [email, setEmail] = useState("");
  const [profiles, setProfiles] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchParams, setSearchParams] = useSearchParams();
  const tab = searchParams.get("tab") || "profiles";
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
    setFavorites(getFavorites());
  }, []);

  function switchTab(key) {
    setSearchParams({ tab: key });
    if (key === "favorites") setFavorites(getFavorites());
  }

  function removeFav(type, id) {
    removeFavorite(type, id);
    setFavorites(getFavorites());
    toast.info("Removed from favorites");
  }

  async function handleLogout() {
    await signOut();
    toast.success("Logged out");
    navigate("/app/login", { replace: true });
  }

  return (
    <div className="admin-page">
      <div className="admin-header">
        <div>
          <h1 className="admin-title">My Account</h1>
          <p className="admin-subtitle">{email}</p>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <Link to="/app/claim" className="admin-btn-primary">
            + Claim Code
          </Link>
          <button className="admin-btn-ghost danger" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="qt-tabs">
        {TABS.map((t) => (
          <button
            key={t.key}
            className={`qt-tab ${tab === t.key ? "active" : ""}`}
            onClick={() => switchTab(t.key)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* ===== Profiles ===== */}
      {tab === "profiles" && (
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
                    <Link to={`/app/edit/${p.id}`} className="admin-btn-ghost">
                      Edit
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ===== Favorites ===== */}
      {tab === "favorites" && (
        <div className="admin-list">
          <h2 className="admin-section-title">
            Favorites ({favorites.length})
          </h2>
          {favorites.length === 0 ? (
            <p className="admin-subtitle">
              No favorites yet. Tap the heart on any profile to save it here.
            </p>
          ) : (
            <div className="admin-table">
              {favorites.map((f) => (
                <div key={`${f.type}/${f.id}`} className="admin-row">
                  <div className="admin-row-main">
                    {f.avatar ? (
                      <img src={f.avatar} alt="" className="admin-row-avatar" />
                    ) : (
                      <div className="admin-row-avatar fallback">
                        {(f.name || "?")[0].toUpperCase()}
                      </div>
                    )}
                    <div>
                      <div className="admin-row-name">{f.name}</div>
                      <div className="admin-row-id">
                        /{f.type}/{f.id}
                      </div>
                    </div>
                  </div>
                  <div className="admin-row-actions">
                    <a
                      href={`/${f.type}/${f.id}`}
                      className="admin-btn-ghost"
                    >
                      View
                    </a>
                    <button
                      className="admin-btn-ghost danger"
                      onClick={() => removeFav(f.type, f.id)}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ===== Account ===== */}
      {tab === "account" && (
        <div className="admin-list">
          <h2 className="admin-section-title">Account Details</h2>
          <div className="admin-row">
            <div>
              <div className="admin-row-name">Email</div>
              <div className="admin-row-id">{email}</div>
            </div>
          </div>
          <div className="admin-row">
            <div>
              <div className="admin-row-name">Owned Profiles</div>
              <div className="admin-row-id">{profiles.length}</div>
            </div>
          </div>
          <div className="admin-row">
            <div>
              <div className="admin-row-name">Favorites</div>
              <div className="admin-row-id">{favorites.length}</div>
            </div>
          </div>
          <div className="admin-actions">
            <button className="admin-btn-ghost danger" onClick={handleLogout}>
              Logout
            </button>
          </div>
        </div>
      )}
    </div>
  );
}