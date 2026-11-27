// src/features/restaurant-system/components/Spinner.jsx
export default function Spinner({ size = 'md' }) {
  const sizeClasses = size === 'sm' ? 'h-4 w-4 border-2' : 'h-10 w-10 border-2';

  return (
    <span
      role="status"
      aria-label="Loading"
      className={`inline-block animate-spin rounded-full border-white/20 border-t-emerald-400 ${sizeClasses}`}
    />
  );
}
