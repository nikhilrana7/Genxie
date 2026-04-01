import {
  DOCUMENT_TYPES,
  TONE_OPTIONS,
  LENGTH_OPTIONS,
} from '../../constants/documentGenerate';
import LoadingSpinner from './LoadingSpinner';

export default function GenerateFormPanel({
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
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white/90 p-6 shadow-lg shadow-slate-200/50 backdrop-blur-sm dark:border-slate-700 dark:bg-slate-900/90 dark:shadow-black/20">
      <div className="mb-6 border-b border-slate-100 pb-4 dark:border-slate-800">
        <h2 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-white">
          Create document
        </h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Describe what you need. We will generate structured HTML you can edit and export.
        </p>
      </div>

      <div className="space-y-5">
        <div>
          <label htmlFor="doc-title" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
            Document title
          </label>
          <input
            id="doc-title"
            type="text"
            value={documentTitle}
            onChange={(e) => onTitleChange(e.target.value)}
            placeholder="e.g. Quarterly sustainability report"
            className="w-full rounded-xl border border-slate-200 bg-slate-50/80 px-4 py-2.5 text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-600 dark:bg-slate-800 dark:text-white"
          />
        </div>

        <div>
          <label htmlFor="doc-prompt" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
            Description / prompt <span className="text-red-500">*</span>
          </label>
          <textarea
            id="doc-prompt"
            value={prompt}
            onChange={(e) => onPromptChange(e.target.value)}
            placeholder="What should this document cover? Be specific for better results."
            rows={6}
            className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50/80 px-4 py-3 text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-600 dark:bg-slate-800 dark:text-white"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="doc-type" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
              Document type
            </label>
            <select
              id="doc-type"
              value={documentType}
              onChange={(e) => onDocumentTypeChange(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/80 px-4 py-2.5 text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-600 dark:bg-slate-800 dark:text-white"
            >
              {DOCUMENT_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="doc-tone" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
              Tone
            </label>
            <select
              id="doc-tone"
              value={tone}
              onChange={(e) => onToneChange(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/80 px-4 py-2.5 text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-600 dark:bg-slate-800 dark:text-white"
            >
              {TONE_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="doc-length" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
            Length
          </label>
          <select
            id="doc-length"
            value={length}
            onChange={(e) => onLengthChange(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50/80 px-4 py-2.5 text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-600 dark:bg-slate-800 dark:text-white"
          >
            {LENGTH_OPTIONS.map((l) => (
              <option key={l.value} value={l.value}>
                {l.label}
              </option>
            ))}
          </select>
        </div>

        {validationError && (
          <p className="text-sm text-red-600 dark:text-red-400" role="alert">
            {validationError}
          </p>
        )}

        {isLoading && (
          <div className="rounded-xl border border-indigo-100 bg-indigo-50/60 px-4 py-3 dark:border-indigo-900/50 dark:bg-indigo-950/30">
            <LoadingSpinner label="Generating your document…" />
          </div>
        )}

        <div className="flex flex-wrap gap-3 pt-1">
          <button
            type="button"
            onClick={onGenerate}
            disabled={isLoading}
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoading ? 'Generating…' : 'Generate document'}
          </button>
          <button
            type="button"
            onClick={onClearPrompt}
            disabled={isLoading}
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            Clear prompt
          </button>
        </div>

        {newDocConfirmOpen && (
          <div
            ref={newDocConfirmRef}
            className="mt-5 rounded-xl border-2 border-amber-400/80 bg-amber-50 p-4 shadow-md dark:border-amber-500/60 dark:bg-amber-950/50"
            role="dialog"
            aria-modal="true"
            aria-labelledby="new-doc-confirm-title"
          >
            <p
              id="new-doc-confirm-title"
              className="mb-3 text-sm font-semibold text-amber-950 dark:text-amber-100"
            >
              Discard the current document and start a new one?
            </p>
            <p className="mb-4 text-xs text-amber-900/90 dark:text-amber-200/90">
              Your unsaved edits will be lost. You can choose No to keep working.
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onNewDocCancel?.()}
                className="inline-flex min-h-[40px] min-w-[88px] items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
              >
                No, keep editing
              </button>
              <button
                type="button"
                onClick={() => onNewDocConfirm?.()}
                className="inline-flex min-h-[40px] min-w-[88px] items-center justify-center rounded-lg bg-amber-600 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-700"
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
