import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { getSession } from "../lib/appAuth";
import { uploadAvatar } from "../lib/cloudinary";

const EDITABLE_FIELDS = [
  "name", "bio", "avatar", "email", "whatsapp", "phone", "phone2",
  "instagram", "facebook", "twitter", "threads", "linkedin", "github",
  "discord", "tiktok", "website", "menu_url", "telegram", "youtube",
  "maps", "instapay", "wallet1", "wallet2", "wallet3", "wallet4",
  "custom_url", "custom_label",
];

export default function AppEdit() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState(null);
  const [error, setError] = useState("");
  const [ok, setOk] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    let mounted = true;
    async function load() {
      const session = await getSession();
      const email = session?.user?.email?.toLowerCase() || "";

      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", id)
        .single();

      if (!mounted) return;

      if (error || !data) {
        setError("Profile not found");
        setLoading(false);
        return;
      }

      if ((data.owner_email || "").toLowerCase() !== email) {
        setError("You don't own this profile");
        setLoading(false);
        return;
      }

      setForm(data);
      setLoading(false);
    }
    load();
    return () => { mounted = false; };
  }, [id]);

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleAvatarChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    setUploading(true);
    try {
      const url = await uploadAvatar(file);
      update("avatar", url);
    } catch (err) {
      setError(err?.message || "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  async function handleSave(e) {
    e.preventDefault();
    setError("");
    setOk("");
    if (!form?.name?.trim()) {
      setError("Name is required");
      return;
    }

    setSaving(true);

    const payload = {};
    for (const key of EDITABLE_FIELDS) {
      const v = form[key];
      payload[key] = v === undefined || v === "" ? null : v;
    }

    const { error } = await supabase
      .from("profiles")
      .update(payload)
      .eq("id", id);

    setSaving(false);

    if (error) {
      setError(error.message);
    } else {
      setOk("Saved successfully ✅");
    }
  }

  if (loading) {
    return (
      <div className="admin-login">
        <div className="admin-login-card">
          <p className="profile-bio">Loading...</p>
        </div>
      </div>
    );
  }

  if (error && !form) {
    return (
      <div className="admin-login">
        <div className="admin-login-card">
          <p className="admin-error">{error}</p>
          <Link to="/app" className="admin-btn-ghost">← Back</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-page">
      <div className="admin-header">
        <div>
          <h1 className="admin-title">Edit Profile</h1>
          <p className="admin-subtitle">/{form.type}/{form.id}</p>
        </div>
        <Link to="/app" className="admin-btn-ghost">← Back</Link>
      </div>

      {error && <div className="admin-alert err">{error}</div>}
      {ok && <div className="admin-alert ok">{ok}</div>}

      <form className="admin-form" onSubmit={handleSave}>
        <div className="admin-grid-2">
          <div className="admin-field">
            <label>Name *</label>
            <input
              className="admin-input"
              value={form.name || ""}
              onChange={(e) => update("name", e.target.value)}
            />
          </div>

          <div className="admin-field">
            <label>Avatar</label>
            <input
              className="admin-input"
              value={form.avatar || ""}
              onChange={(e) => update("avatar", e.target.value)}
              placeholder="https://..."
            />
            <input type="file" accept="image/*" onChange={handleAvatarChange} />
            {uploading && <small>Uploading...</small>}
            {form.avatar && (
              <img
                src={form.avatar}
                alt="avatar preview"
                style={{ width: 64, height: 64, borderRadius: "50%", marginTop: 8, objectFit: "cover" }}
              />
            )}
          </div>

          <div className="admin-field admin-full">
            <label>Bio</label>
            <textarea
              className="admin-input"
              rows={2}
              value={form.bio || ""}
              onChange={(e) => update("bio", e.target.value)}
            />
          </div>
        </div>

        {/* Contact */}
        <h3 className="admin-section-title" style={{ marginTop: 24 }}>Contact</h3>
        <div className="admin-grid-3">
          {[
            ["email", "Email"],
            ["phone", "Phone"],
            ["phone2", "Phone 2"],
            ["whatsapp", "WhatsApp"],
            ["telegram", "Telegram"],
            ["instapay", "InstaPay"],
            ["maps", "Google Maps"],
          ].map(([k, label]) => (
            <div className="admin-field" key={k}>
              <label>{label}</label>
              <input
                className="admin-input"
                value={form[k] || ""}
                onChange={(e) => update(k, e.target.value)}
              />
            </div>
          ))}
        </div>

        {/* Wallets */}
        <h3 className="admin-section-title" style={{ marginTop: 24 }}>
          Electronic Wallets
        </h3>
        <div className="admin-grid-2">
          {[
            ["wallet1", "Vodafone Cash Link"],
            ["wallet2", "Orange Cash Link"],
            ["wallet3", "E& Money Link"],
            ["wallet4", "WE Pay Link"],
          ].map(([k, label]) => (
            <div className="admin-field" key={k}>
              <label>{label}</label>
              <input
                className="admin-input"
                value={form[k] || ""}
                onChange={(e) => update(k, e.target.value)}
              />
            </div>
          ))}
        </div>

        {/* Social */}
        <h3 className="admin-section-title" style={{ marginTop: 24 }}>
          Social Links
        </h3>
        <div className="admin-grid-3">
          {[
            ["instagram", "Instagram"],
            ["tiktok", "TikTok"],
            ["facebook", "Facebook"],
            ["twitter", "Twitter / X"],
            ["threads", "Threads"],
            ["linkedin", "LinkedIn"],
            ["github", "GitHub"],
            ["discord", "Discord"],
            ["youtube", "YouTube"],
          ].map(([k, label]) => (
            <div className="admin-field" key={k}>
              <label>{label}</label>
              <input
                className="admin-input"
                value={form[k] || ""}
                onChange={(e) => update(k, e.target.value)}
              />
            </div>
          ))}
        </div>

        {/* Other */}
        <h3 className="admin-section-title" style={{ marginTop: 24 }}>Other</h3>
        <div className="admin-grid-2">
          <div className="admin-field">
            <label>Website</label>
            <input
              className="admin-input"
              value={form.website || ""}
              onChange={(e) => update("website", e.target.value)}
            />
          </div>
          <div className="admin-field">
            <label>Menu URL</label>
            <input
              className="admin-input"
              value={form.menu_url || ""}
              onChange={(e) => update("menu_url", e.target.value)}
            />
          </div>
          <div className="admin-field">
            <label>Custom Link — Label</label>
            <input
              className="admin-input"
              value={form.custom_label || ""}
              onChange={(e) => update("custom_label", e.target.value)}
            />
          </div>
          <div className="admin-field admin-full">
            <label>Custom Link — URL</label>
            <input
              className="admin-input"
              value={form.custom_url || ""}
              onChange={(e) => update("custom_url", e.target.value)}
            />
          </div>
        </div>

        <div className="admin-actions">
          <button className="admin-btn-primary" type="submit" disabled={saving}>
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
}