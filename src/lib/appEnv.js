const DEV_KEY = "qt_dev_app";

export function isAppEnv() {
  if (typeof window === "undefined") return false;

  try {
    const params = new URLSearchParams(window.location.search);
    const dev = params.get("dev");
    if (dev === "1") localStorage.setItem(DEV_KEY, "1");
    if (dev === "0") localStorage.removeItem(DEV_KEY);
    if (localStorage.getItem(DEV_KEY) === "1") return true;
  } catch {
    // ignore storage errors
  }

  // Capacitor / Cordova native
  if (window.Capacitor?.isNativePlatform?.()) return true;

  // Android WebView
  if (navigator.userAgent?.includes("; wv")) return true;

  // TWA / PWA standalone
  if (document.referrer?.startsWith("android-app://")) return true;
  if (window.matchMedia?.("(display-mode: standalone)")?.matches) return true;
  if (window.navigator.standalone === true) return true;

  return false;
}