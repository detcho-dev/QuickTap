function setMeta(attr, key, content) {
    if (!content) return;
    let el = document.head.querySelector(`meta[${attr}="${key}"]`);
    if (!el) {
      el = document.createElement("meta");
      el.setAttribute(attr, key);
      document.head.appendChild(el);
    }
    el.setAttribute("content", content);
  }
  
  export function setProfileMeta({ title, description, image, url }) {
    if (title) document.title = title;
  
    setMeta("name", "description", description || "");
    setMeta("property", "og:title", title || "");
    setMeta("property", "og:description", description || "");
    setMeta("property", "og:image", image || "");
    setMeta("property", "og:url", url || window.location.href);
    setMeta("property", "og:type", "profile");
    setMeta("name", "twitter:card", "summary_large_image");
    setMeta("name", "twitter:title", title || "");
    setMeta("name", "twitter:description", description || "");
    setMeta("name", "twitter:image", image || "");
  }
  
  export function resetMeta() {
    document.title = "QuickTap — Premium NFC Smart Cards";
  }