import { Copy, Download, FileText, FileDown } from 'lucide-react';

export default function OutputActions({
  isDark = true,
  onCopy,
  onDownloadTxt,
  onDownloadPdf,
  onDownloadDocx,
  disabled,
  copyDone,
  downloadTitle,
}) {
  const baseBtn =
    'inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-xs font-medium shadow-sm transition duration-300 disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm hover:-translate-y-0.5';

  const variants = {
    neutral: isDark
      ? 'border-white/10 bg-white/5 text-slate-100 hover:border-white/20 hover:bg-white/10'
      : 'border-slate-200 bg-white text-slate-800 hover:border-slate-300 hover:bg-slate-50',
    cyan: isDark
      ? 'border-cyan-300/20 bg-cyan-300/10 text-cyan-50 hover:border-cyan-300/40 hover:bg-cyan-300/15'
      : 'border-sky-200 bg-sky-50 text-sky-800 hover:border-sky-300 hover:bg-sky-100',
    indigo: isDark
      ? 'border-indigo-300/20 bg-indigo-300/10 text-indigo-50 hover:border-indigo-300/40 hover:bg-indigo-300/15'
      : 'border-indigo-200 bg-indigo-50 text-indigo-800 hover:border-indigo-300 hover:bg-indigo-100',
  };

  return (
    <div className="flex flex-wrap items-center gap-2" title={downloadTitle || undefined}>
      <button
        type="button"
        className={`${baseBtn} ${variants.cyan}`}
        onClick={onCopy}
        disabled={disabled}
        title="Copy plain text (no formatting) to the clipboard."
      >
        <Copy className="h-4 w-4 shrink-0" aria-hidden />
        {copyDone ? 'Copied!' : 'Copy text'}
      </button>
      <button
        type="button"
        className={`${baseBtn} ${variants.neutral}`}
        onClick={onDownloadTxt}
        disabled={disabled}
        title="Download the document as a plain text file (.txt)."
      >
        <FileText className="h-4 w-4 shrink-0" aria-hidden />
        .txt
      </button>
      <button
        type="button"
        className={`${baseBtn} ${variants.indigo}`}
        onClick={onDownloadPdf}
        disabled={disabled}
        title="Download as PDF. Layout follows headings and paragraphs."
      >
        <FileDown className="h-4 w-4 shrink-0" aria-hidden />
        PDF
      </button>
      <button
        type="button"
        className={`${baseBtn} ${variants.neutral}`}
        onClick={onDownloadDocx}
        disabled={disabled}
        title="Download as Microsoft Word (.docx)."
      >
        <Download className="h-4 w-4 shrink-0" aria-hidden />
        DOCX
      </button>
    </div>
  );
}
