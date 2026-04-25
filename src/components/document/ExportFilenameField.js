export default function ExportFilenameField({ value, onChange, hint, placeholder, className = '', isDark = true }) {
  return (
    <div className={`rounded-3xl border p-4 ${isDark ? 'border-white/10 bg-white/5' : 'border-slate-200 bg-white/80'} ${className}`}>
      <label
        htmlFor="export-filename"
        className={`mb-1.5 block text-sm font-medium ${isDark ? 'text-slate-100' : 'text-slate-800'}`}
      >
        File name for PDF / DOCX / TXT
      </label>
      <p className={`mb-2 text-xs leading-6 ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>{hint}</p>
      <input
        id="export-filename"
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoComplete="off"
        className={`w-full rounded-2xl border px-3 py-2.5 text-sm outline-none transition duration-300 focus:ring-4 ${
          isDark
            ? 'border-white/10 bg-slate-950/40 text-slate-100 placeholder:text-slate-500 focus:border-cyan-300/50 focus:ring-cyan-300/10'
            : 'border-slate-200 bg-white text-slate-900 placeholder:text-slate-400 focus:border-sky-400 focus:ring-sky-200/60'
        }`}
      />
    </div>
  );
}
