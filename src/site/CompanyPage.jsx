import ProfilePage from "./ProfilePage";
import { useEffect } from "react";
import { setProfileMeta, resetMeta } from "../lib/seo";
export default function CompanyPage() {
  useEffect(() => {
    if (!data) return;
    setProfileMeta({
      title: `${data.name || id} — QuickTap`,
      description: data.bio || `Connect with ${data.name || id} on QuickTap`,
      image: data.avatar || `${window.location.origin}/icon-512.png`,
      url: window.location.href,
    });
    return () => resetMeta();
  }, [data, id]);

  return <ProfilePage type="company" />;
}
