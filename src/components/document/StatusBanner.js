export default function StatusBanner({ type, message, onDismiss, isDark = true }) {
  if (!message) return null;

  const styles =
    type === 'success'
      ? isDark
        ? 'border-emerald-300/30 bg-emerald-400/10 text-emerald-50'
        : 'border-emerald-200 bg-emerald-50 text-emerald-800'
      : type === 'error'
        ? isDark
          ? 'border-rose-300/30 bg-rose-500/10 text-rose-50'
          : 'border-rose-200 bg-rose-50 text-rose-800'
        : isDark
          ? 'border-white/10 bg-white/5 text-slate-100'
          : 'border-slate-200 bg-white text-slate-800';

  return (
    <div className={`flex items-start justify-between gap-3 rounded-2xl border px-4 py-3 text-sm shadow-lg shadow-black/10 ${styles}`} role="alert">
      <p className="flex-1 leading-relaxed">{message}</p>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          className={`shrink-0 rounded-full border px-3 py-1 text-xs font-medium text-inherit transition ${
            isDark ? 'border-white/10 bg-white/5 hover:bg-white/10' : 'border-slate-200 bg-white hover:bg-slate-50'
          }`}
        >
          Dismiss
        </button>
      )}
    </div>
  );
}
