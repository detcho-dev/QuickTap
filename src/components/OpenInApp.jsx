import { useEffect, useState } from "react";

const APK_URL = "/downloads/QuickTap.apk";
const PACKAGE_NAME = "app.vercel.quicktap_tags.twa"; // نفس اللي في assetlinks
const ATTEMPT_KEY = "qt_intent_attempted";

function isAndroid() {
  return /android/i.test(navigator.userAgent || "");
}
function isIOS() {
  return /iphone|ipad|ipod/i.test(navigator.userAgent || "");
}

function buildIntentUrl() {
  const u = new URL(window.location.href);
  u.searchParams.delete("dev"); // نشيل dev من رابط الفتح
  const fallback = encodeURIComponent(u.toString());
  return `intent://${u.host}${u.pathname}${u.search}#Intent;scheme=https;package=${PACKAGE_NAME};S.browser_fallback_url=${fallback};end`;
}

export default function OpenInApp() {
  const [platform, setPlatform] = useState("desktop");
  const [notInstalled, setNotInstalled] = useState(false);

  useEffect(() => {
    const p = isAndroid() ? "android" : isIOS() ? "ios" : "desktop";
    setPlatform(p);

    if (p !== "android") return;

    // محاولة تلقائية مرة واحدة فقط في نفس التاب عشان مفيش loop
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

  return (
    <div className="admin-login">
      <div className="admin-login-card">
        <h1 className="profile-name">Open in QuickTap App</h1>
        <p className="profile-bio">
          This area is only available inside the QuickTap mobile app.
        </p>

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
          >
            Download APK
          </a>
        )}
      </div>
    </div>
  );
}