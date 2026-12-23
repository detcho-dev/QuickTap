import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getFavorites, removeFavorite } from "../lib/favorites";

export default function AppFavorites() {
  const [list, setList] = useState([]);

  useEffect(() => {
    setList(getFavorites());
  }, []);

  function remove(type, id) {
    removeFavorite(type, id);
    setList(getFavorites());
  }

  return (
    <div className="admin-page">
      <div className="admin-header">
        <div>
          <h1 className="admin-title">Favorites</h1>
          <p className="admin-subtitle">Saved on this device</p>
        </div>
        <Link to="/app" className="admin-btn-ghost">
          ← Back
        </Link>
      </div>

      <div className="admin-list">
        {list.length === 0 ? (
          <p className="admin-subtitle">No favorites yet.</p>
        ) : (
          <div className="admin-table">
            {list.map((f) => (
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
                  <Link to={`/${f.type}/${f.id}`} className="admin-btn-ghost">
                    View
                  </Link>
                  <button
                    className="admin-btn-ghost danger"
                    onClick={() => remove(f.type, f.id)}
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}