import fs from "fs";
import path from "path";

const SITE_URL = "https://quicktap-tags.vercel.app";
const LOGO_URL = `${SITE_URL}/og-image.png`;

function escapeHtml(str = "") {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function replaceMeta(html, attr, key, value) {
  const safe = escapeHtml(value);
  const re = new RegExp(
    `(<meta[^>]+${attr}=["']${key}["'][^>]+content=["'])([^"']*)(["'])`,
    "i",
  );
  if (re.test(html)) {
    return html.replace(re, `$1${safe}$3`);
  }
  return html.replace(
    "</head>",
    `<meta ${attr}="${key}" content="${safe}" />\n</head>`,
  );
}

export default async function handler(req, res) {
  const { type, id } = req.query;

  // جلب ملف index.html
  let html = "";
  try {
    const p = path.join(process.cwd(), "dist", "index.html");
    if (fs.existsSync(p)) html = fs.readFileSync(p, "utf8");
  } catch {}

  if (!html) {
    try {
      const r = await fetch(`${SITE_URL}/index.html`);
      html = await r.text();
    } catch {}
  }

  if (!html) {
    res.status(500).send("Index not found");
    return;
  }

  let name = "QuickTap";
  let bio = "Share all your links with one tap. Premium NFC cards and tags.";
  let avatar = LOGO_URL;

  try {
    const supabaseUrl =
      process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
    const supabaseKey =
      process.env.VITE_SUPABASE_ANON_KEY ||
      process.env.SUPABASE_ANON_KEY;

    if (supabaseUrl && supabaseKey && id && type) {
      const url =
        `${supabaseUrl}/rest/v1/profiles` +
        `?id=eq.${encodeURIComponent(id)}` +
        `&type=eq.${encodeURIComponent(type)}` +
        `&select=name,bio,avatar,id,type&limit=1`;

      const resp = await fetch(url, {
        headers: {
          apikey: supabaseKey,
          Authorization: `Bearer ${supabaseKey}`,
        },
      });

      if (resp.ok) {
        const rows = await resp.json();
        const profile = rows?.[0];
        if (profile) {
          name = profile.name || profile.id || name;
          if (profile.bio) bio = profile.bio;
          if (profile.avatar) avatar = profile.avatar.replace(
            "/upload/",
            "/upload/c_fill,w_512,h_512,q_auto,f_jpg/",
          );
        }
      }
    }
  } catch {
    // fallback للافتراضي
  }

  const pageUrl = `${SITE_URL}/${type || "user"}/${id || ""}`;
  const title = `${name} — QuickTap`;

  // تحديث العنوان الأساسي
  html = html.replace(/<title>.*?<\/title>/i, `<title>${escapeHtml(title)}</title>`);

  // OG / Twitter tags
  html = replaceMeta(html, "property", "og:title", title);
  html = replaceMeta(html, "property", "og:description", bio);
  html = replaceMeta(html, "property", "og:image", avatar);
  html = replaceMeta(html, "property", "og:url", pageUrl);
  html = replaceMeta(html, "name", "twitter:title", title);
  html = replaceMeta(html, "name", "twitter:description", bio);
  html = replaceMeta(html, "name", "twitter:image", avatar);
  html = replaceMeta(html, "name", "twitter:url", pageUrl);

  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Cache-Control", "s-maxage=300, stale-while-revalidate=600");
  res.status(200).send(html);
}