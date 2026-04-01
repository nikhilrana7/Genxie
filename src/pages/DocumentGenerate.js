import { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { Moon, Sun, FileEdit } from 'lucide-react';

import RichTextEditor from '../components/RichTextEditor';
import Navbar from '../components/Navbar';
import GenerateFormPanel from '../components/document/GenerateFormPanel';
import StatusBanner from '../components/document/StatusBanner';
import OutputActions from '../components/document/OutputActions';
import { pagesForLength } from '../constants/documentGenerate';
import { countWordsPlain, countCharactersPlain } from '../lib/documentStats';
import {
  exportHtmlToPdf,
  exportHtmlToDocx,
  downloadPlainText,
  stripHtmlToText,
} from '../lib/documentExport';
import { sanitizeFileBase } from '../lib/filenameUtils';
import ExportFilenameField from '../components/document/ExportFilenameField';
import { useNewDocument } from '../context/NewDocumentContext';

function formatApiError(result, status) {
  if (!result) return `Something went wrong (HTTP ${status}). Please try again.`;
  const upstreamMsg = result.upstream?.error?.message;
  if (typeof upstreamMsg === 'string' && upstreamMsg.trim()) return upstreamMsg.trim();
  if (result.details) return result.details;
  if (typeof result.error === 'string') return result.error;
  return `Request failed (HTTP ${status}).`;
}

export default function DocumentGenerate() {
  const newDoc = useNewDocument();
  const newDocConfirmRef = useRef(null);

  const [documentTitle, setDocumentTitle] = useState('');
  const [prompt, setPrompt] = useState('');
  const [documentType, setDocumentType] = useState('Report');
  const [tone, setTone] = useState('Formal');
  const [length, setLength] = useState('medium');

  const [documentContent, setDocumentContent] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [validationError, setValidationError] = useState('');
  const [statusError, setStatusError] = useState('');
  const [statusSuccess, setStatusSuccess] = useState('');
  const [isDark, setIsDark] = useState(false);
  const [copyDone, setCopyDone] = useState(false);
  /** Optional override for downloaded file base name (no extension) */
  const [exportFileName, setExportFileName] = useState('');

  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (isDark) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  }, [isDark]);

  useEffect(() => {
    if (!copyDone) return;
    const t = setTimeout(() => setCopyDone(false), 2000);
    return () => clearTimeout(t);
  }, [copyDone]);

  useEffect(() => {
    if (!newDoc?.newDocumentConfirmOpen || !newDocConfirmRef.current) return;
    newDocConfirmRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [newDoc?.newDocumentConfirmOpen]);

  const wordCount = useMemo(() => countWordsPlain(documentContent), [documentContent]);
  const charCount = useMemo(() => countCharactersPlain(documentContent), [documentContent]);

  const hasContent = Boolean(documentContent?.trim());

  const resolvedExportBase = useMemo(
    () => sanitizeFileBase(exportFileName.trim() || documentTitle.trim() || 'document'),
    [exportFileName, documentTitle]
  );

  const generateDocument = useCallback(async () => {
    const trimmed = prompt.trim();
    setValidationError('');
    setStatusError('');
    setStatusSuccess('');

    if (!trimmed) {
      setValidationError('Please enter a description or prompt so we know what to write.');
      return;
    }

    setIsLoading(true);
    try {
      const pages = pagesForLength(length);
      const res = await fetch('/api/gemini', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: trimmed,
          pages,
          length,
          documentType,
          tone,
          title: documentTitle.trim(),
        }),
      });

      const result = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(formatApiError(result, res.status));
      }

      if (result?.formattedText) {
        setDocumentContent(result.formattedText);
        setDocumentTitle((t) => (t.trim() ? t : result.title || 'Untitled document'));
        setStatusSuccess('Document generated. You can edit it below, then copy or download.');
      } else {
        throw new Error('The response did not include document content. Please try again.');
      }
    } catch (error) {
      console.error('Generate error:', error);
      setStatusError(error?.message || 'Could not generate the document. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, [prompt, length, documentType, tone, documentTitle]);

  const handleCopy = useCallback(async () => {
    const text = stripHtmlToText(documentContent);
    if (!text.trim()) {
      setStatusError('Nothing to copy yet. Generate a document first.');
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
      setCopyDone(true);
      setStatusError('');
    } catch {
      setStatusError('Copy failed. Your browser may block clipboard access.');
    }
  }, [documentContent]);

  const handleExportPdf = useCallback(() => {
    if (!hasContent) return;
    exportHtmlToPdf(documentContent, resolvedExportBase);
  }, [documentContent, resolvedExportBase, hasContent]);

  const handleExportDocx = useCallback(async () => {
    if (!hasContent) return;
    await exportHtmlToDocx(documentContent, resolvedExportBase);
  }, [documentContent, resolvedExportBase, hasContent]);

  const handleExportTxt = useCallback(() => {
    if (!hasContent) return;
    downloadPlainText(documentContent, resolvedExportBase);
  }, [documentContent, resolvedExportBase, hasContent]);

  return (
    <div
      className={`min-h-screen bg-gradient-to-br from-slate-100 via-indigo-50/80 to-violet-100/90 pb-28 transition-colors dark:from-slate-950 dark:via-slate-900 dark:to-slate-950`}
    >
      <header className="border-b border-slate-200/80 bg-white/70 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/80">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-md">
              <FileEdit className="h-5 w-5" aria-hidden />
            </div>
            <div>
              <h1 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-white sm:text-xl">
                Document studio
              </h1>
              <p className="text-sm text-slate-500 dark:text-slate-400">Generate, refine, and export</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsDark((d) => !d)}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            {isDark ? 'Light' : 'Dark'}
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
          <section className="lg:col-span-5">
            <GenerateFormPanel
              documentTitle={documentTitle}
              onTitleChange={setDocumentTitle}
              prompt={prompt}
              onPromptChange={setPrompt}
              documentType={documentType}
              onDocumentTypeChange={setDocumentType}
              tone={tone}
              onToneChange={setTone}
              length={length}
              onLengthChange={setLength}
              onGenerate={generateDocument}
              onClearPrompt={() => {
                setPrompt('');
                setValidationError('');
              }}
              isLoading={isLoading}
              validationError={validationError}
              newDocConfirmOpen={Boolean(newDoc?.newDocumentConfirmOpen)}
              onNewDocConfirm={newDoc?.confirmNewDocument}
              onNewDocCancel={newDoc?.dismissNewDocumentConfirm}
              newDocConfirmRef={newDocConfirmRef}
            />
          </section>

          <section className="lg:col-span-7">
            <div className="rounded-2xl border border-slate-200/80 bg-white/90 p-6 shadow-lg shadow-slate-200/40 backdrop-blur-sm dark:border-slate-700 dark:bg-slate-900/90 dark:shadow-black/30">
              <div className="mb-4 flex flex-col gap-3 border-b border-slate-100 pb-4 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Output</h2>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    Editable rich text — changes are included when you export.
                  </p>
                </div>
                {hasContent && (
                  <div className="flex flex-wrap gap-3 text-xs text-slate-600 dark:text-slate-300">
                    <span className="rounded-lg bg-slate-100 px-2.5 py-1 dark:bg-slate-800">
                      Words: <strong className="font-semibold text-slate-900 dark:text-white">{wordCount}</strong>
                    </span>
                    <span className="rounded-lg bg-slate-100 px-2.5 py-1 dark:bg-slate-800">
                      Characters:{' '}
                      <strong className="font-semibold text-slate-900 dark:text-white">{charCount}</strong>
                    </span>
                  </div>
                )}
              </div>

              <div className="mb-4 space-y-3">
                <StatusBanner
                  type="success"
                  message={statusSuccess}
                  onDismiss={statusSuccess ? () => setStatusSuccess('') : undefined}
                />
                <StatusBanner
                  type="error"
                  message={statusError}
                  onDismiss={statusError ? () => setStatusError('') : undefined}
                />
              </div>

              <div className="relative z-20 mb-4 space-y-3 rounded-xl border-2 border-indigo-200/80 bg-white/95 p-4 shadow-md ring-1 ring-slate-200/50 backdrop-blur-md dark:border-indigo-500/40 dark:bg-slate-900/95 dark:ring-slate-700/50">
                <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                  Download file name &amp; export
                </h3>
                <ExportFilenameField
                  value={exportFileName}
                  onChange={setExportFileName}
                  hint="No extension needed — we add .pdf, .docx, or .txt. If empty, your document title is used."
                  placeholder={sanitizeFileBase(documentTitle || 'my-document', 'my-document')}
                />
                <OutputActions
                  onCopy={handleCopy}
                  onDownloadTxt={handleExportTxt}
                  onDownloadPdf={handleExportPdf}
                  onDownloadDocx={handleExportDocx}
                  disabled={!hasContent}
                  copyDone={copyDone}
                  downloadTitle={`Download as “${resolvedExportBase}.[ext]”`}
                />
                {!hasContent && (
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Generate a document first — then copy and download buttons will activate.
                  </p>
                )}
              </div>

              <div className="max-h-[min(72vh,900px)] overflow-y-auto overflow-x-hidden rounded-xl border border-slate-200 bg-slate-50/30 dark:border-slate-600 dark:bg-slate-950/20">
                <RichTextEditor value={documentContent} onChange={setDocumentContent} />
              </div>

              {!hasContent && !isLoading && (
                <p className="mt-4 text-center text-sm text-slate-500 dark:text-slate-400">
                  Generated content will appear here after you click &quot;Generate document&quot;.
                </p>
              )}
            </div>
          </section>
        </div>
      </main>

      <div className="fixed bottom-0 left-0 right-0 z-40 flex justify-center bg-white/90 py-2 backdrop-blur-md dark:bg-slate-900/90">
        <Navbar />
      </div>
    </div>
  );
}
