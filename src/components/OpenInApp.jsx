import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

const APK_URL = "/downloads/QuickTap.apk";
const PACKAGE_NAME = "app.vercel.quicktap_tags.twa";
const ATTEMPT_KEY = "qt_intent_attempted";

// CounterAPI (Fallback سريع)
const COUNTER_NS = "quicktap-tags";
const COUNTER_KEY = "apk-downloads";

function isAndroid() {
  return /android/i.test(navigator.userAgent || "");
}
function isIOS() {
  return /iphone|ipad|ipod/i.test(navigator.userAgent || "");
}

function buildIntentUrl() {
  const u = new URL(window.location.href);
  u.searchParams.delete("dev");
  const fallback = encodeURIComponent(u.toString());
  return `intent://${u.host}${u.pathname}${u.search}#Intent;scheme=https;package=${PACKAGE_NAME};S.browser_fallback_url=${fallback};end`;
}

// ====== Supabase Helpers ======
async function getSupabaseCount() {
  try {
    const { data, error } = await supabase.rpc("get_downloads_count");
    if (error) throw error;
    return Number(data) || 0;
  } catch {
    return null;
  }
}

async function trackSupabaseDownload() {
  try {
    await supabase.rpc("track_download");
  } catch {
    // ignore
  }
}

// ====== CounterAPI Helpers ======
async function getCounterApiCount() {
  try {
    const r = await fetch(
      `https://api.counterapi.dev/v1/${COUNTER_NS}/${COUNTER_KEY}`,
    );
    const json = await r.json();
    return Number(json?.count) || 0;
  } catch {
    return null;
  }
}

async function bumpCounterApi() {
  try {
    await fetch(
      `https://api.counterapi.dev/v1/${COUNTER_NS}/${COUNTER_KEY}/up`,
      { method: "GET" },
    );
  } catch {
    // ignore
  }
}

export default function OpenInApp() {
  const [platform, setPlatform] = useState("desktop");
  const [notInstalled, setNotInstalled] = useState(false);
  const [downloads, setDownloads] = useState(null);

  useEffect(() => {
    const p = isAndroid() ? "android" : isIOS() ? "ios" : "desktop";
    setPlatform(p);

    // جلب العداد: Supabase الأول، Fallback لـ CounterAPI
    (async () => {
      const sb = await getSupabaseCount();
      if (sb !== null) {
        setDownloads(sb);
        return;
      }
      const ca = await getCounterApiCount();
      if (ca !== null) setDownloads(ca);
    })();

    if (p !== "android") return;

    if (sessionStorage.getItem(ATTEMPT_KEY) === "1") {
      setNotInstalled(true);
      return;
    }
    sessionStorage.setItem(ATTEMPT_KEY, "1");
    tryOpen();
    // eslint-disable-next-line
  }, []);

  function tryOpen() {
    if (!isAndroid()) return;
    const intentUrl = buildIntentUrl();

    const timer = setTimeout(() => {
      if (document.visibilityState === "visible") setNotInstalled(true);
    }, 1600);

    const onVis = () => {
      if (document.hidden) clearTimeout(timer);
    };
    document.addEventListener("visibilitychange", onVis);
    window.location.href = intentUrl;

    setTimeout(() => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVis);
    }, 5000);
  }

  async function handleDownloadClick() {
    // نزيد العداد في الاتنين
    setDownloads((d) => (typeof d === "number" ? d + 1 : d));

    trackSupabaseDownload();
    bumpCounterApi();
  }

  return (
    <div className="admin-login">
      <div className="admin-login-card">
        <h1 className="profile-name">Open in QuickTap App</h1>
        <p className="profile-bio">
          This area is only available inside the QuickTap mobile app.
        </p>

        {typeof downloads === "number" && (
          <p
            className="profile-bio"
            style={{ color: "#c4b5fd", fontWeight: 700, fontSize: 18 }}
          >
            ⬇ {downloads.toLocaleString()} downloads
          </p>
        )}

        {platform === "ios" && (
          <p className="profile-bio">
            iOS app is coming soon. Please use an Android device for now.
          </p>
        )}

        {platform === "desktop" && (
          <p className="profile-bio">
            Open this page on your Android phone, or download the APK below.
          </p>
        )}

        {platform === "android" && notInstalled && (
          <p className="profile-bio">
            Couldn't open the app automatically. If it's installed, tap
            “Open in App”. Otherwise, download it below.
          </p>
        )}

        {platform === "android" && (
          <button
            className="admin-btn-primary"
            onClick={tryOpen}
            style={{ marginTop: 8 }}
          >
            Open in App
          </button>
        )}

        {platform !== "ios" && (
          <a
            href={APK_URL}
            className="admin-btn-ghost"
            download
            style={{ marginTop: 10, display: "inline-block" }}
            onClick={handleDownloadClick}
          >
            Download APK
          </a>
        )}
      </div>
    </div>
  );
}