import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { logout } from "../lib/adminAuth";

const EMPTY = {
  id: "",
  type: "user",
  name: "",
  bio: "",
  avatar: "",
  email: "",
  whatsapp: "",
  phone: "",
  phone2: "",
  instagram: "",
  facebook: "",
  twitter: "",
  threads: "",
  linkedin: "",
  github: "",
  discord: "",
  tiktok: "",
  website: "",
  menu_url: "",
  telegram: "",
  youtube: "",
  maps: "",
  instapay: "",
  wallet1: "",
  wallet2: "",
  wallet3: "",
  wallet4: "",
  custom_url: "",
  custom_label: "",
  ownership_active: false,
  activation_code: "",
  owner_email: "",
};

function generateCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 8; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  if (!/[A-Z]/.test(code) || !/[0-9]/.test(code)) return generateCode();
  return code;
}

export default function AdminDashboard() {
  const [form, setForm] = useState(EMPTY);
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [search, setSearch] = useState("");
  const [ownershipFilter, setOwnershipFilter] = useState("all");
  const navigate = useNavigate();

  async function fetchProfiles() {
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .order("created_at", { ascending: false });
    if (!error) setProfiles(data || []);
  }

  useEffect(() => {
    fetchProfiles();
  }, []);

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage(null);

    if (!form.id.trim() || !form.name.trim()) {
      setMessage({ type: "err", text: "ID and Name are required" });
      return;
    }

    setLoading(true);

    const payload = Object.fromEntries(
      Object.entries(form).map(([k, v]) => [
        k,
        v === "" || v === undefined ? null : v,
      ]),
    );

    const { error } = await supabase
      .from("profiles")
      .upsert(payload, { onConflict: "id" });

    setLoading(false);

    if (error) {
      setMessage({ type: "err", text: error.message });
    } else {
      setMessage({ type: "ok", text: "Saved successfully ✅" });
      setForm(EMPTY);
      fetchProfiles();
    }
  }

  async function handleDelete(id) {
    if (!confirm(`Delete "${id}"?`)) return;
    const { error } = await supabase.from("profiles").delete().eq("id", id);
    if (error) setMessage({ type: "err", text: error.message });
    else {
      setMessage({ type: "ok", text: "Deleted" });
      fetchProfiles();
    }
  }

  function handleEdit(p) {
    setForm({
      ...EMPTY,
      ...p,
      ownership_active: !!p.ownership_active,
      activation_code: p.activation_code || "",
      owner_email: p.owner_email || "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleLogout() {
    logout();
    navigate("/admin/login");
  }

  // ===== الفلترة + البحث =====
  const filtered = profiles.filter((p) => {
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      (p.id || "").toLowerCase().includes(q) ||
      (p.name || "").toLowerCase().includes(q) ||
      (p.activation_code || "").toLowerCase().includes(q) ||
      (p.owner_email || "").toLowerCase().includes(q);

    let matchesOwnership = true;
    if (ownershipFilter === "owned") {
      matchesOwnership = !!p.owner_email; // مملوك فعلياً (حد Claim)
    } else if (ownershipFilter === "unowned") {
      matchesOwnership = !p.owner_email; // غير مملوك
    } else if (ownershipFilter === "active") {
      matchesOwnership = !!p.ownership_active; // التفعيل مفعل وجاهز للكود
    }

    return matchesSearch && matchesOwnership;
  });

  return (
    <div className="admin-page">
      {/* Header */}
      <div className="admin-header">
        <div>
          <h1 className="admin-title">Admin Dashboard</h1>
          <p className="admin-subtitle">Manage users & companies</p>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <button className="admin-btn-ghost" onClick={() => navigate("/")}>
            View Site
          </button>
          <button className="admin-btn-ghost danger" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </div>

      {message && (
        <div className={`admin-alert ${message.type}`}>{message.text}</div>
      )}

      {/* Form */}
      <form className="admin-form" onSubmit={handleSubmit}>
        <h2 className="admin-section-title">
          {form.id ? "Edit Profile" : "Add New Profile"}
        </h2>

        {/* Basic Info */}
        <div className="admin-grid-2">
          <div className="admin-field">
            <label>ID *</label>
            <input
              className="admin-input"
              placeholder="e.g. ahmed or techco"
              value={form.id}
              onChange={(e) => update("id", e.target.value)}
              disabled={!!profiles.find((p) => p.id === form.id)}
            />
            <small>Letters/numbers only. Used in the URL.</small>
          </div>

          <div className="admin-field">
            <label>Type *</label>
            <select
              className="admin-input"
              value={form.type}
              onChange={(e) => update("type", e.target.value)}
            >
              <option value="user">User</option>
              <option value="company">Company</option>
            </select>
          </div>

          <div className="admin-field">
            <label>Name *</label>
            <input
              className="admin-input"
              value={form.name}
              onChange={(e) => update("name", e.target.value)}
              placeholder="Ahmed Mohamed"
            />
          </div>

          <div className="admin-field">
            <label>Avatar URL</label>
            <input
              className="admin-input"
              value={form.avatar}
              onChange={(e) => update("avatar", e.target.value)}
              placeholder="https://..."
            />
          </div>

          <div className="admin-field admin-full">
            <label>Bio</label>
            <textarea
              className="admin-input"
              rows={2}
              value={form.bio}
              onChange={(e) => update("bio", e.target.value)}
              placeholder="Short description"
            />
          </div>
        </div>

        {/* Ownership */}
        <h3 className="admin-section-title" style={{ marginTop: 24 }}>
          Ownership
        </h3>

        <div className="admin-grid-2">
          <div className="admin-field">
            <label>Ownership Active</label>
            <input
              type="checkbox"
              checked={!!form.ownership_active}
              onChange={(e) => {
                const checked = e.target.checked;
                setForm((f) => ({
                  ...f,
                  ownership_active: checked,
                  activation_code: checked
                    ? f.activation_code || generateCode()
                    : null,
                  owner_email: checked ? f.owner_email : null,
                }));
              }}
            />
            <small>Customer can claim using the code below</small>
          </div>

          <div className="admin-field">
            <label>Activation Code</label>
            <div style={{ display: "flex", gap: 8 }}>
              <input
                className="admin-input"
                value={form.activation_code || ""}
                onChange={(e) =>
                  update("activation_code", e.target.value.toUpperCase())
                }
                disabled={!form.ownership_active}
                placeholder="Auto-generated"
              />
              <button
                type="button"
                className="admin-btn-ghost"
                disabled={!form.ownership_active}
                onClick={() => update("activation_code", generateCode())}
              >
                Generate
              </button>
              {form.activation_code && (
                <button
                  type="button"
                  className="admin-btn-ghost"
                  onClick={() => {
                    navigator.clipboard.writeText(form.activation_code);
                    setMessage({ type: "ok", text: "Code copied ✅" });
                  }}
                >
                  Copy
                </button>
              )}
            </div>
          </div>

          <div className="admin-field">
            <label>Owner Email (claimed)</label>
            <input
              className="admin-input"
              value={form.owner_email || ""}
              onChange={(e) => update("owner_email", e.target.value)}
              placeholder="Not claimed yet"
            />
          </div>
        </div>

        {/* Contact */}
        <h3 className="admin-section-title" style={{ marginTop: 24 }}>
          Contact
        </h3>

        <div className="admin-grid-3">
          <div className="admin-field">
            <label>Email</label>
            <input
              className="admin-input"
              type="email"
              placeholder="name@example.com"
              value={form.email}
              onChange={(e) => update("email", e.target.value)}
            />
          </div>

          <div className="admin-field">
            <label>Phone</label>
            <input
              className="admin-input"
              type="tel"
              placeholder="+201001234567"
              value={form.phone}
              onChange={(e) => update("phone", e.target.value)}
            />
          </div>

          <div className="admin-field">
            <label>Phone 2</label>
            <input
              className="admin-input"
              type="tel"
              placeholder="+201001234567"
              value={form.phone2}
              onChange={(e) => update("phone2", e.target.value)}
            />
          </div>

          <div className="admin-field">
            <label>WhatsApp</label>
            <input
              className="admin-input"
              placeholder="201001234567 or username"
              value={form.whatsapp}
              onChange={(e) => update("whatsapp", e.target.value)}
            />
            <small>Number or username</small>
          </div>

          <div className="admin-field">
            <label>Telegram</label>
            <input
              className="admin-input"
              placeholder="username"
              value={form.telegram}
              onChange={(e) => update("telegram", e.target.value)}
            />
            <small>Without @</small>
          </div>

          <div className="admin-field">
            <label>InstaPay</label>
            <input
              className="admin-input"
              placeholder="username or link"
              value={form.instapay}
              onChange={(e) => update("instapay", e.target.value)}
            />
            <small>Username or full link</small>
          </div>

          <div className="admin-field">
            <label>Google Maps</label>
            <input
              className="admin-input"
              placeholder="https://maps.google.com/..."
              value={form.maps}
              onChange={(e) => update("maps", e.target.value)}
            />
            <small>Full share link</small>
          </div>
        </div>

        {/* Wallets */}
        <h3 className="admin-section-title" style={{ marginTop: 24 }}>
          Electronic Wallets
        </h3>

        <div className="admin-grid-2">
          <div className="admin-field">
            <label>Vodafone Cash Link</label>
            <input
              className="admin-input"
              placeholder="https://..."
              value={form.wallet1}
              onChange={(e) => update("wallet1", e.target.value)}
            />
          </div>
          <div className="admin-field">
            <label>Orange Cash Link</label>
            <input
              className="admin-input"
              placeholder="https://..."
              value={form.wallet2}
              onChange={(e) => update("wallet2", e.target.value)}
            />
          </div>
          <div className="admin-field">
            <label>E& Money Link</label>
            <input
              className="admin-input"
              placeholder="https://..."
              value={form.wallet3}
              onChange={(e) => update("wallet3", e.target.value)}
            />
          </div>
          <div className="admin-field">
            <label>WE Pay Link</label>
            <input
              className="admin-input"
              placeholder="https://..."
              value={form.wallet4}
              onChange={(e) => update("wallet4", e.target.value)}
            />
          </div>
        </div>

        {/* Social */}
        <h3 className="admin-section-title" style={{ marginTop: 24 }}>
          Social Links
        </h3>

        <div className="admin-grid-3">
          {[
            ["instagram", "Instagram", "username"],
            ["tiktok", "TikTok", "username"],
            ["facebook", "Facebook", "username"],
            ["twitter", "Twitter / X", "username"],
            ["threads", "Threads", "username"],
            ["linkedin", "LinkedIn", "username"],
            ["github", "GitHub", "username"],
            ["discord", "Discord", "https://discord.gg/..."],
            ["youtube", "YouTube", "@channel or link"],
          ].map(([key, label, ph]) => (
            <div className="admin-field" key={key}>
              <label>{label}</label>
              <input
                className="admin-input"
                placeholder={ph}
                value={form[key] || ""}
                onChange={(e) => update(key, e.target.value)}
              />
            </div>
          ))}
        </div>

        {/* Other */}
        <h3 className="admin-section-title" style={{ marginTop: 24 }}>
          Other
        </h3>

        <div className="admin-grid-2">
          <div className="admin-field">
            <label>Website</label>
            <input
              className="admin-input"
              placeholder="https://example.com"
              value={form.website}
              onChange={(e) => update("website", e.target.value)}
            />
          </div>

          <div className="admin-field">
            <label>Menu URL (زرار المينيو)</label>
            <input
              className="admin-input"
              placeholder="https://linktr.ee/username"
              value={form.menu_url}
              onChange={(e) => update("menu_url", e.target.value)}
            />
          </div>

          <div className="admin-field">
            <label>Custom Link — Label</label>
            <input
              className="admin-input"
              placeholder="e.g. My Portfolio"
              value={form.custom_label}
              onChange={(e) => update("custom_label", e.target.value)}
            />
          </div>

          <div className="admin-field admin-full">
            <label>Custom Link — URL</label>
            <input
              className="admin-input"
              placeholder="https://example.com/anything"
              value={form.custom_url}
              onChange={(e) => update("custom_url", e.target.value)}
            />
          </div>
        </div>

        <div className="admin-actions">
          <button type="submit" className="admin-btn-primary" disabled={loading}>
            {loading
              ? "Saving..."
              : form.id && profiles.find((p) => p.id === form.id)
                ? "Update Profile"
                : "Add Profile"}
          </button>
          {form.id && (
            <button
              type="button"
              className="admin-btn-ghost"
              onClick={() => setForm(EMPTY)}
            >
              Clear
            </button>
          )}
        </div>
      </form>

      {/* List */}
      <div className="admin-list">
        <div className="admin-list-header">
          <h2 className="admin-section-title">
            All Profiles ({filtered.length})
          </h2>

          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            {/* فلتر الملكية */}
            <select
              className="admin-input"
              style={{ maxWidth: 200 }}
              value={ownershipFilter}
              onChange={(e) => setOwnershipFilter(e.target.value)}
            >
              <option value="all">All Ownership</option>
              <option value="owned">Owned (Claimed)</option>
              <option value="unowned">Unowned</option>
              <option value="active">Active Code</option>
            </select>

            {/* بحث */}
            <input
              className="admin-input"
              style={{ maxWidth: 260 }}
              placeholder="Search ID, Name, Code..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {filtered.length === 0 ? (
          <p className="admin-subtitle">No profiles match your filter.</p>
        ) : (
          <div className="admin-table">
            {filtered.map((p) => (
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
                    <div className="admin-row-name">
                      {p.name}
                      {p.owner_email && (
                        <span
                          style={{
                            marginInlineStart: 8,
                            fontSize: 11,
                            padding: "2px 8px",
                            borderRadius: 999,
                            background: "rgba(74,222,128,0.15)",
                            color: "#4ade80",
                            border: "1px solid rgba(74,222,128,0.4)",
                          }}
                        >
                          Owned
                        </span>
                      )}
                      {!p.owner_email && p.ownership_active && (
                        <span
                          style={{
                            marginInlineStart: 8,
                            fontSize: 11,
                            padding: "2px 8px",
                            borderRadius: 999,
                            background: "rgba(124,108,248,0.15)",
                            color: "#c4b5fd",
                            border: "1px solid rgba(124,108,248,0.4)",
                          }}
                        >
                          Active Code
                        </span>
                      )}
                    </div>
                    <div className="admin-row-id">
                      /{p.type}/{p.id}
                      {p.activation_code && (
                        <span style={{ marginInlineStart: 8, opacity: 0.85 }}>
                          • Code: <strong>{p.activation_code}</strong>
                        </span>
                      )}
                      {p.owner_email && (
                        <span style={{ marginInlineStart: 8, opacity: 0.85 }}>
                          • Owner: {p.owner_email}
                        </span>
                      )}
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
                  <button
                    className="admin-btn-ghost"
                    onClick={() => handleEdit(p)}
                  >
                    Edit
                  </button>
                  <button
                    className="admin-btn-ghost danger"
                    onClick={() => handleDelete(p.id)}
                  >
                    Delete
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