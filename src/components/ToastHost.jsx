import { useEffect, useState } from "react";
import { subscribeToast } from "../lib/toast";

export default function ToastHost() {
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    const unsub = subscribeToast((t) => {
      setToasts((prev) => [...prev, t]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((x) => x.id !== t.id));
      }, t.duration || 3200);
    });
    return unsub;
  }, []);

  if (!toasts.length) return null;

  return (
    <div className="qt-toast-host">
      {toasts.map((t) => (
        <div key={t.id} className={`qt-toast ${t.type}`}>
          {t.message}
        </div>
      ))}
    </div>
  );
}