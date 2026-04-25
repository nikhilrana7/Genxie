import { DOCUMENT_TYPES, TONE_OPTIONS, LENGTH_OPTIONS } from '../../constants/documentGenerate';
import LoadingSpinner from './LoadingSpinner';

export default function GenerateFormPanel({
  isDark = true,
  documentTitle,
  onTitleChange,
  prompt,
  onPromptChange,
  documentType,
  onDocumentTypeChange,
  tone,
  onToneChange,
  length,
  onLengthChange,
  onGenerate,
  onClearPrompt,
  isLoading,
  validationError,
  newDocConfirmOpen = false,
  onNewDocConfirm,
  onNewDocCancel,
  newDocConfirmRef,
}) {
  const fieldClass =
    `w-full rounded-2xl border px-4 py-3 text-sm outline-none transition duration-300 focus:ring-4 ${
      isDark
        ? 'border-white/10 bg-white/5 text-slate-100 placeholder:text-slate-400 focus:border-cyan-300/50 focus:bg-white/[0.08] focus:ring-cyan-300/10'
        : 'border-slate-200 bg-white text-slate-900 placeholder:text-slate-400 focus:border-sky-400 focus:bg-white focus:ring-sky-200/60'
    }`;

  return (
    <div className={`rounded-[2rem] border p-6 shadow-[0_20px_60px_rgba(0,0,0,0.28)] backdrop-blur-xl sm:p-7 ${
      isDark ? 'border-white/10 bg-white/5' : 'border-slate-200/80 bg-white/85 shadow-slate-200/50'
    }`}>
      <div className={`mb-6 border-b pb-4 ${isDark ? 'border-white/10' : 'border-slate-200/80'}`}>
        <p className={`text-xs font-semibold uppercase tracking-[0.24em] ${isDark ? 'text-cyan-200/80' : 'text-sky-700'}`}>Create document</p>
        <h2 className={`mt-2 text-lg font-semibold tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>Shape the brief</h2>
        <p className={`mt-1 text-sm leading-6 ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
          Describe what you need. We will generate structured HTML you can edit and export.
        </p>
      </div>

      <div className="space-y-5">
        <div>
          <label htmlFor="doc-title" className={`mb-1.5 block text-sm font-medium ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>
            Document title
          </label>
          <input
            id="doc-title"
            type="text"
            value={documentTitle}
            onChange={(e) => onTitleChange(e.target.value)}
            placeholder="e.g. Quarterly sustainability report"
            className={fieldClass}
          />
        </div>

        <div>
          <label htmlFor="doc-prompt" className={`mb-1.5 block text-sm font-medium ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>
            Description / prompt <span className={isDark ? 'text-cyan-300' : 'text-sky-600'}>*</span>
          </label>
          <textarea
            id="doc-prompt"
            value={prompt}
            onChange={(e) => onPromptChange(e.target.value)}
            placeholder="What should this document cover? Be specific for better results."
            rows={6}
            className={`${fieldClass} resize-y`}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="doc-type" className={`mb-1.5 block text-sm font-medium ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>
              Document type
            </label>
            <select
              id="doc-type"
              value={documentType}
              onChange={(e) => onDocumentTypeChange(e.target.value)}
              className={fieldClass}
            >
              {DOCUMENT_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="doc-tone" className={`mb-1.5 block text-sm font-medium ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>
              Tone
            </label>
            <select id="doc-tone" value={tone} onChange={(e) => onToneChange(e.target.value)} className={fieldClass}>
              {TONE_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="doc-length" className={`mb-1.5 block text-sm font-medium ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>
            Length
          </label>
          <select
            id="doc-length"
            value={length}
            onChange={(e) => onLengthChange(e.target.value)}
            className={fieldClass}
          >
            {LENGTH_OPTIONS.map((l) => (
              <option key={l.value} value={l.value}>
                {l.label}
              </option>
            ))}
          </select>
        </div>

        {validationError && (
          <div className={`rounded-2xl border px-4 py-3 text-sm ${isDark ? 'border-rose-400/30 bg-rose-500/10 text-rose-100' : 'border-rose-200 bg-rose-50 text-rose-700'}`} role="alert">
            {validationError}
          </div>
        )}

        {isLoading && (
          <div className={`rounded-2xl border px-4 py-3 ${isDark ? 'border-cyan-300/20 bg-cyan-300/10' : 'border-sky-200 bg-sky-50'}`}>
            <LoadingSpinner label="Generating your document..." isDark={isDark} />
          </div>
        )}

        <div className="flex flex-wrap gap-3 pt-1">
          <button
            type="button"
            onClick={onGenerate}
            disabled={isLoading}
            className="inline-flex min-h-[46px] items-center justify-center rounded-full bg-gradient-to-r from-cyan-400 via-blue-500 to-violet-500 px-6 py-2.5 text-sm font-semibold text-white shadow-[0_12px_30px_rgba(59,130,246,0.35)] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_16px_36px_rgba(59,130,246,0.45)] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoading ? 'Generating...' : 'Generate document'}
          </button>
          <button
            type="button"
            onClick={onClearPrompt}
            disabled={isLoading}
            className={`inline-flex min-h-[46px] items-center justify-center rounded-full border px-5 py-2.5 text-sm font-medium transition duration-300 hover:-translate-y-0.5 disabled:opacity-50 ${
              isDark ? 'border-white/10 bg-white/5 text-slate-100 hover:border-white/20 hover:bg-white/10' : 'border-slate-200 bg-white text-slate-800 hover:border-slate-300 hover:bg-slate-50'
            }`}
          >
            Clear prompt
          </button>
        </div>

        {newDocConfirmOpen && (
          <div
            ref={newDocConfirmRef}
            className={`mt-5 rounded-3xl border p-4 shadow-lg ${
              isDark ? 'border-amber-300/30 bg-amber-400/10 shadow-black/20' : 'border-amber-200 bg-amber-50 shadow-slate-200/50'
            }`}
            role="dialog"
            aria-modal="true"
            aria-labelledby="new-doc-confirm-title"
          >
            <p id="new-doc-confirm-title" className={`mb-3 text-sm font-semibold ${isDark ? 'text-amber-100' : 'text-amber-900'}`}>
              Discard the current document and start a new one?
            </p>
            <p className={`mb-4 text-xs leading-6 ${isDark ? 'text-amber-50/85' : 'text-amber-800'}`}>
              Your unsaved edits will be lost. You can choose No to keep working.
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onNewDocCancel?.()}
                className={`inline-flex min-h-[40px] min-w-[88px] items-center justify-center rounded-full border px-4 py-2 text-sm font-medium transition ${
                  isDark ? 'border-white/10 bg-white/5 text-slate-100 hover:bg-white/10' : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50'
                }`}
              >
                No, keep editing
              </button>
              <button
                type="button"
                onClick={() => onNewDocConfirm?.()}
                className="inline-flex min-h-[40px] min-w-[88px] items-center justify-center rounded-full bg-amber-400 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-amber-300"
              >
                Yes, start new
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
