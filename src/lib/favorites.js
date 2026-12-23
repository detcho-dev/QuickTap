const KEY = "qt_favorites";

export function getFavorites() {
  try {
    const raw = localStorage.getItem(KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

export function saveFavorites(list) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    // ignore
  }
}

export function isFavorite(type, id) {
  return getFavorites().some((f) => f.type === type && f.id === id);
}

export function toggleFavorite(profile) {
  const list = getFavorites();
  const idx = list.findIndex(
    (f) => f.type === profile.type && f.id === profile.id,
  );
  if (idx >= 0) {
    list.splice(idx, 1);
    saveFavorites(list);
    return false;
  }
  list.unshift({
    type: profile.type,
    id: profile.id,
    name: profile.name || profile.id,
    avatar: profile.avatar || "",
    savedAt: Date.now(),
  });
  saveFavorites(list);
  return true;
}

export function removeFavorite(type, id) {
  const list = getFavorites().filter(
    (f) => !(f.type === type && f.id === id),
  );
  saveFavorites(list);
}