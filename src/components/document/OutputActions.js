import { Copy, Download, FileText, FileDown } from 'lucide-react';

export default function OutputActions({
  onCopy,
  onDownloadTxt,
  onDownloadPdf,
  onDownloadDocx,
  disabled,
  copyDone,
  downloadTitle,
}) {
  const btn =
    'inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 sm:text-sm';

  return (
    <div className="flex flex-wrap items-center gap-2" title={downloadTitle || undefined}>
      <button
        type="button"
        className={btn}
        onClick={onCopy}
        disabled={disabled}
        title="Copy plain text (no formatting) to the clipboard."
      >
        <Copy className="h-4 w-4 shrink-0" aria-hidden />
        {copyDone ? 'Copied!' : 'Copy text'}
      </button>
      <button
        type="button"
        className={btn}
        onClick={onDownloadTxt}
        disabled={disabled}
        title="Download the document as a plain text file (.txt)."
      >
        <FileText className="h-4 w-4 shrink-0" aria-hidden />
        .txt
      </button>
      <button
        type="button"
        className={btn}
        onClick={onDownloadPdf}
        disabled={disabled}
        title="Download as PDF. Layout follows headings and paragraphs."
      >
        <FileDown className="h-4 w-4 shrink-0" aria-hidden />
        PDF
      </button>
      <button
        type="button"
        className={btn}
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
