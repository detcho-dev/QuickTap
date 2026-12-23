import { useEffect, useState } from "react";
import { FaHeart, FaRegHeart } from "react-icons/fa";
import { isFavorite, toggleFavorite } from "../lib/favorites";

export default function FavoriteButton({ profile }) {
  const [fav, setFav] = useState(false);

  useEffect(() => {
    if (profile?.type && profile?.id) {
      setFav(isFavorite(profile.type, profile.id));
    }
  }, [profile?.type, profile?.id]);

  if (!profile?.type || !profile?.id) return null;

  function handle(e) {
    e.preventDefault();
    e.stopPropagation();
    const now = toggleFavorite(profile);
    setFav(now);
  }

  return (
    <button
      type="button"
      className={`fav-btn ${fav ? "active" : ""}`}
      onClick={handle}
      aria-label={fav ? "Remove from favorites" : "Add to favorites"}
      title={fav ? "Remove from favorites" : "Add to favorites"}
    >
      {fav ? <FaHeart /> : <FaRegHeart />}
    </button>
  );
}