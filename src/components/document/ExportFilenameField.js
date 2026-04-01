export default function ExportFilenameField({ value, onChange, hint, placeholder, className = '' }) {
  return (
    <div className={`rounded-xl border border-slate-200 bg-slate-50/60 p-4 dark:border-slate-600 dark:bg-slate-800/50 ${className}`}>
      <label
        htmlFor="export-filename"
        className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300"
      >
        File name for PDF / DOCX / TXT
      </label>
      <p className="mb-2 text-xs text-slate-500 dark:text-slate-400">{hint}</p>
      <input
        id="export-filename"
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoComplete="off"
        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-600 dark:bg-slate-900 dark:text-white dark:placeholder:text-slate-500"
      />
    </div>
  );
}
