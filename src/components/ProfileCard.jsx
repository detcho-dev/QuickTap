import {
  FaWhatsapp,
  FaPhoneAlt,
  FaEnvelope,
  FaInstagram,
  FaFacebook,
  FaTwitter,
  FaTiktok,
  FaLinkedin,
  FaGithub,
  FaDiscord,
  FaTelegram,       // ← جديد
  FaYoutube,        // ← جديد
  FaMapMarkerAlt, 
  FaUtensils,// ← جديد
} from "react-icons/fa";
import { SiThreads } from "react-icons/si";
import { Globe, Link2 } from "lucide-react";  // ← Link2 جديد
import FavoriteButton from "./FavoriteButton";

const WALLET_LOGOS = {
  wallet1: "https://res.cloudinary.com/dqyxzsnyq/image/upload/v1795690140/OIP_ktax9t.webp",
  wallet2: "https://res.cloudinary.com/dqyxzsnyq/image/upload/v1795690187/OIP_kgq72m.webp",
  wallet3: "https://res.cloudinary.com/dqyxzsnyq/image/upload/v1795690293/download_xi8xug.webp",
  wallet4: "https://res.cloudinary.com/dqyxzsnyq/image/upload/v1795690374/OIP_oekety.webp",
};

export default function ProfileCard({ data, type }) {
  const links = [
     {
      key: "menu",
      url: data.menu_url,
      icon: <FaUtensils />,
      label: "Menu",
    },
  {
  key: "whatsapp",
  url: (() => {
    if (!data.whatsapp) return null;
    const v = data.whatsapp.trim();
    if (v.startsWith("http")) return v;
    const digits = v.replace(/\D/g, "");
    if (digits.length >= 8) return `https://wa.me/${digits}`;
    return `https://wa.me/${v}`;
  })(),
  icon: <FaWhatsapp />,
},
        {
      key: "phone",
      url: data.phone && `tel:${data.phone}`,
      icon: <FaPhoneAlt />,
    },
    {
      key: "phone2",
      url: data.phone2 && `tel:${data.phone2}`,
      icon: <FaPhoneAlt />, // ❌ نفس الأيقونة
      label: "phone 2",
    },
{
  key: "email",
  url: data.email && `mailto:${data.email}`,
  icon: <FaEnvelope />,
},
{
  key: "telegram",
  url:
    data.telegram &&
    (data.telegram.startsWith("http")
      ? data.telegram
      : `https://t.me/${data.telegram.replace(/^@/, "")}`),
  icon: <FaTelegram />,
},
    {
      key: "instagram",
      url:
        data.instagram &&
        (data.instagram.startsWith("http")
          ? data.instagram
          : `https://instagram.com/${data.instagram}`),
      icon: <FaInstagram />,
    },
    {
      key: "tiktok",
      url:
        data.tiktok &&
        (data.tiktok.startsWith("http")
          ? data.tiktok
          : `https://tiktok.com/@${data.tiktok}`),
      icon: <FaTiktok />,
    },
    {
      key: "facebook",
      url:
        data.facebook &&
        (data.facebook.startsWith("http")
          ? data.facebook
          : `https://facebook.com/${data.facebook}`),
      icon: <FaFacebook />,
    },
    {
      key: "twitter",
      url:
        data.twitter &&
        (data.twitter.startsWith("http")
          ? data.twitter
          : `https://x.com/${data.twitter}`),
      icon: <FaTwitter />,
    },
    {
      key: "threads",
      url:
        data.threads &&
        (data.threads.startsWith("http")
          ? data.threads
          : `https://threads.net/@${data.threads}`),
      icon: <SiThreads />,
    },
    {
      key: "linkedin",
      url:
        data.linkedin &&
        (data.linkedin.startsWith("http")
          ? data.linkedin
          : `https://linkedin.com/in/${data.linkedin}`),
      icon: <FaLinkedin />,
    },
    {
      key: "github",
      url:
        data.github &&
        (data.github.startsWith("http")
          ? data.github
          : `https://github.com/${data.github}`),
      icon: <FaGithub />,
    },
    { key: "discord", url: data.discord, icon: <FaDiscord /> },
    {
  key: "youtube",
  url:
    data.youtube &&
    (data.youtube.startsWith("http")
      ? data.youtube
      : data.youtube.startsWith("@")
        ? `https://youtube.com/${data.youtube}`
        : `https://youtube.com/@${data.youtube}`),
  icon: <FaYoutube />,
},
    {
      key: "website",
      url:
        data.website &&
        (data.website.startsWith("http")
          ? data.website
          : `https://${data.website}`),
      icon: <Globe />,
    },
    {
  key: "maps",
  url: data.maps,
  icon: <FaMapMarkerAlt />,
  label: "Google Maps",
},
{
      key: "instapay",
      url: data.instapay,
      icon: <img src="https://res.cloudinary.com/dqyxzsnyq/image/upload/v1793452548/instapay-rHt5wPTI_a8xbc3.png" alt="InstaPay" className="instapay-icon" />,
      label: "InstaPay",
    },
    {
  key: "wallet1",
  url: data.wallet1 &&
    (data.wallet1.startsWith("http") ? data.wallet1 : `https://${data.wallet1}`),
  icon: <img src={WALLET_LOGOS.wallet1} alt="Wallet 1" className="instapay-icon" />,
  label: "Wallet 1",
},
{
  key: "wallet2",
  url: data.wallet2 &&
    (data.wallet2.startsWith("http") ? data.wallet2 : `https://${data.wallet2}`),
  icon: <img src={WALLET_LOGOS.wallet2} alt="Wallet 2" className="instapay-icon" />,
  label: "Wallet 2",
},
{
  key: "wallet3",
  url: data.wallet3 &&
    (data.wallet3.startsWith("http") ? data.wallet3 : `https://${data.wallet3}`),
  icon: <img src={WALLET_LOGOS.wallet3} alt="Wallet 3" className="instapay-icon" />,
  label: "Wallet 3",
},
{
  key: "wallet4",
  url: data.wallet4 &&
    (data.wallet4.startsWith("http") ? data.wallet4 : `https://${data.wallet4}`),
  icon: <img src={WALLET_LOGOS.wallet4} alt="Wallet 4" className="instapay-icon" />,
  label: "Wallet 4",
},
{
      key: data.custom_label || "custom",
      url:
        data.custom_url &&
        (data.custom_url.startsWith("http")
          ? data.custom_url
          : `https://${data.custom_url}`),
      icon: <Link2 className="w-5 h-5" />,
      label: data.custom_label || "Custom Link", // الاسم اللي هيظهر
      isWide: true, // علامة عشان نعرف إنه بياخد مساحة كبيرة
    },
  ].filter((l) => l.url);

  return (
    <div className="profile-card">
      <FavoriteButton
        profile={{ type, id: data.id, name: data.name, avatar: data.avatar }}
      />
      {data.avatar ? (
        <div className="profile-avatar-wrap">
          <img src={data.avatar} alt={data.name} className="profile-avatar" />
        </div>
      ) : (
        <div className="profile-avatar-wrap">
          <div className="profile-avatar-fallback">
            {data.name?.[0]?.toUpperCase() || "?"}
          </div>
        </div>
      )}

      <span className="profile-badge">
        {type === "company" ? "Company" : "Personal"}
      </span>

      <h1 className="profile-name">{data.name}</h1>

      {data.bio && <p className="profile-bio">{data.bio}</p>}
      {links.length > 0 ? (
        <div className="social-grid">
          {links.map((l) => (
            <a
              key={l.key}
              href={l.url}
              target="_blank"
              rel="noopener noreferrer"
              className={`social-btn ${l.isWide ? "social-btn-wide" : ""}`}
              aria-label={l.label || l.key}
              title={l.label || l.key}
            >
              {l.icon}
              {/* لو الزرار واسع، اعرض الاسم اللي جانبه */}
              {l.isWide && <span>{l.label}</span>}
            </a>
          ))}
        </div>
      ) : (
        <p className="social-empty">No links available</p>
      )}
    </div>
  );
  function InstaPayIcon({ className = "h-5 w-5" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08s5.97 1.09 6 3.08c-1.29 1.94-3.5 3.22-6 3.22z" />
    </svg>
  );
}
}
