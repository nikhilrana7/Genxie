import { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { Moon, Sun, FileEdit, Sparkles, WandSparkles, Layers3, PenLine, Download } from 'lucide-react';
import { motion } from 'framer-motion';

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
  const [isDark, setIsDark] = useState(true);
  const [copyDone, setCopyDone] = useState(false);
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

  const productivityStats = useMemo(
    () => [
      { label: 'Prompt ready', value: prompt.trim() ? 'Yes' : 'Not yet' },
      { label: 'Live words', value: String(wordCount) },
      { label: 'Export formats', value: 'PDF / DOCX / TXT' },
    ],
    [prompt, wordCount]
  );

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

  const guidanceCards = [
    {
      icon: WandSparkles,
      title: 'Sharper prompts',
      text: 'Guided inputs with clearer hierarchy and less visual noise.',
    },
    {
      icon: Layers3,
      title: 'Stronger contrast',
      text: 'A deeper tone that makes controls, states, and content easier to scan.',
    },
    {
      icon: Download,
      title: 'Faster exporting',
      text: 'Lighter interaction states that keep downloads and copy actions obvious.',
    },
  ];

  return (
    <div
      className={`relative min-h-screen overflow-hidden pb-28 transition-colors ${
        isDark ? 'bg-[#08111f] text-slate-100' : 'bg-[radial-gradient(circle_at_top_left,_rgba(219,234,254,0.85),_transparent_34%),radial-gradient(circle_at_top_right,_rgba(199,210,254,0.8),_transparent_30%),linear-gradient(180deg,_rgba(248,250,252,1)_0%,_rgba(241,245,249,1)_100%)] text-slate-900'
      }`}
    >
      <div className="pointer-events-none absolute inset-0">
        {isDark ? (
          <>
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(59,130,246,0.24),_transparent_32%),radial-gradient(circle_at_top_right,_rgba(168,85,247,0.18),_transparent_28%),linear-gradient(180deg,_rgba(15,23,42,0.96)_0%,_rgba(8,17,31,1)_100%)]" />
            <div className="absolute left-[-8rem] top-20 h-72 w-72 animate-[pulse_10s_ease-in-out_infinite] rounded-full bg-cyan-400/10 blur-3xl" />
            <div className="absolute right-[-6rem] top-40 h-80 w-80 animate-[pulse_14s_ease-in-out_infinite] rounded-full bg-violet-500/10 blur-3xl" />
            <div className="absolute bottom-0 left-1/2 h-64 w-[34rem] -translate-x-1/2 rounded-full bg-indigo-500/10 blur-3xl" />
          </>
        ) : (
          <>
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(96,165,250,0.18),_transparent_35%),radial-gradient(circle_at_top_right,_rgba(129,140,248,0.18),_transparent_30%)]" />
            <div className="absolute left-[-8rem] top-20 h-72 w-72 animate-[pulse_10s_ease-in-out_infinite] rounded-full bg-sky-300/20 blur-3xl" />
            <div className="absolute right-[-6rem] top-40 h-80 w-80 animate-[pulse_14s_ease-in-out_infinite] rounded-full bg-indigo-300/20 blur-3xl" />
            <div className="absolute bottom-0 left-1/2 h-64 w-[34rem] -translate-x-1/2 rounded-full bg-blue-200/30 blur-3xl" />
          </>
        )}
      </div>

      <header
        className={`sticky top-0 z-30 border-b backdrop-blur-xl ${
          isDark ? 'border-white/10 bg-slate-950/60' : 'border-slate-200/80 bg-white/75'
        }`}
      >
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400 via-blue-500 to-violet-500 text-white shadow-[0_10px_30px_rgba(59,130,246,0.35)] ring-1 ring-white/20">
              <FileEdit className="h-5 w-5" aria-hidden />
            </div>
            <div>
              <p className={`text-xs font-semibold uppercase tracking-[0.28em] ${isDark ? 'text-cyan-200/80' : 'text-sky-700'}`}>Workspace</p>
              <h1 className={`text-lg font-semibold tracking-tight sm:text-xl ${isDark ? 'text-white' : 'text-slate-900'}`}>
                Document studio
              </h1>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsDark((d) => !d)}
            className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium shadow-lg transition duration-300 hover:-translate-y-0.5 ${
              isDark
                ? 'border-white/10 bg-white/5 text-slate-100 shadow-black/20 hover:border-cyan-300/40 hover:bg-white/10'
                : 'border-slate-200 bg-white text-slate-800 shadow-slate-200/60 hover:border-sky-300 hover:bg-slate-50'
            }`}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            {isDark ? 'Light' : 'Dark'}
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <motion.section
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: 'easeOut' }}
          className={`mb-8 overflow-hidden rounded-[2rem] border p-6 shadow-[0_20px_80px_rgba(0,0,0,0.28)] backdrop-blur-xl sm:p-8 ${
            isDark ? 'border-white/10 bg-white/5' : 'border-slate-200/80 bg-white/75 shadow-slate-200/50'
          }`}
        >
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-3xl">
              <div
                className={`mb-4 inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em] ${
                  isDark
                    ? 'border-cyan-300/20 bg-cyan-300/10 text-cyan-100'
                    : 'border-sky-300/30 bg-sky-100 text-sky-800'
                }`}
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden />
                Smarter document generation
              </div>
              <h2 className={`max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl lg:text-5xl ${isDark ? 'text-white' : 'text-slate-900'}`}>
                Draft, refine, and export documents from one polished command center.
              </h2>
              <p className={`mt-4 max-w-2xl text-sm leading-7 sm:text-base ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                Shape the prompt, pick the tone, and generate a structured document with better visual rhythm,
                smoother interactions, and a more premium writing workspace.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-3 lg:w-[28rem]">
              {productivityStats.map((item) => (
                <div
                  key={item.label}
                  className={`rounded-2xl border p-4 shadow-lg ${
                    isDark ? 'border-white/10 bg-slate-950/40 shadow-black/20' : 'border-slate-200/80 bg-white/80 shadow-slate-200/60'
                  }`}
                >
                  <p className={`text-xs uppercase tracking-[0.22em] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{item.label}</p>
                  <p className={`mt-2 text-sm font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>{item.value}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {guidanceCards.map((card) => (
              <div
                key={card.title}
                className={`group rounded-2xl border p-4 transition duration-300 hover:-translate-y-1 ${
                  isDark
                    ? 'border-white/10 bg-white/5 hover:border-cyan-300/30 hover:bg-white/[0.08]'
                    : 'border-slate-200/80 bg-white/70 hover:border-sky-300 hover:bg-white'
                }`}
              >
                <card.icon className={`h-5 w-5 transition-transform duration-300 group-hover:scale-110 ${isDark ? 'text-cyan-200' : 'text-sky-600'}`} />
                <h3 className={`mt-3 text-sm font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>{card.title}</h3>
                <p className={`mt-1 text-sm leading-6 ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>{card.text}</p>
              </div>
            ))}
          </div>
        </motion.section>

        <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
          <section className="lg:col-span-5">
            <GenerateFormPanel
              isDark={isDark}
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
            <div
              className={`rounded-[2rem] border p-6 shadow-[0_20px_60px_rgba(0,0,0,0.28)] backdrop-blur-xl sm:p-7 ${
                isDark ? 'border-white/10 bg-white/[0.06]' : 'border-slate-200/80 bg-white/80 shadow-slate-200/50'
              }`}
            >
              <div className={`mb-4 flex flex-col gap-3 border-b pb-4 sm:flex-row sm:items-center sm:justify-between ${
                isDark ? 'border-white/10' : 'border-slate-200/80'
              }`}>
                <div>
                  <div className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-[0.22em] ${
                    isDark ? 'border-cyan-300/20 bg-cyan-300/10 text-cyan-100' : 'border-sky-300/30 bg-sky-100 text-sky-800'
                  }`}>
                    <PenLine className="h-3.5 w-3.5" aria-hidden />
                    Output studio
                  </div>
                  <h2 className={`mt-3 text-lg font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>Editable result</h2>
                  <p className={`text-sm ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                    Changes here are included in every export, so the editor stays fully in your control.
                  </p>
                </div>
                {hasContent && (
                  <div className={`flex flex-wrap gap-3 text-xs ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                    <span className={`rounded-full border px-3 py-1.5 ${isDark ? 'border-white/10 bg-white/5' : 'border-slate-200 bg-slate-50'}`}>
                      Words: <strong className={`font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>{wordCount}</strong>
                    </span>
                    <span className={`rounded-full border px-3 py-1.5 ${isDark ? 'border-white/10 bg-white/5' : 'border-slate-200 bg-slate-50'}`}>
                      Characters: <strong className={`font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>{charCount}</strong>
                    </span>
                  </div>
                )}
              </div>

              <div className="mb-4 space-y-3">
                <StatusBanner
                  isDark={isDark}
                  type="success"
                  message={statusSuccess}
                  onDismiss={statusSuccess ? () => setStatusSuccess('') : undefined}
                />
                <StatusBanner
                  isDark={isDark}
                  type="error"
                  message={statusError}
                  onDismiss={statusError ? () => setStatusError('') : undefined}
                />
              </div>

              <div
                className={`relative z-20 mb-4 space-y-3 rounded-3xl border p-4 shadow-lg ring-1 backdrop-blur-md ${
                  isDark
                    ? 'border-cyan-300/20 bg-slate-950/50 shadow-black/20 ring-white/5'
                    : 'border-sky-200 bg-white/90 shadow-slate-200/50 ring-slate-200/40'
                }`}
              >
                <h3 className={`text-sm font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>Download file name &amp; export</h3>
                <ExportFilenameField
                  value={exportFileName}
                  onChange={setExportFileName}
                  hint="No extension needed. We add .pdf, .docx, or .txt automatically. If empty, your title is used."
                  placeholder={sanitizeFileBase(documentTitle || 'my-document', 'my-document')}
                  isDark={isDark}
                />
                <OutputActions
                  onCopy={handleCopy}
                  onDownloadTxt={handleExportTxt}
                  onDownloadPdf={handleExportPdf}
                  onDownloadDocx={handleExportDocx}
                  disabled={!hasContent}
                  copyDone={copyDone}
                  downloadTitle={`Download as "${resolvedExportBase}.[ext]"`}
                  isDark={isDark}
                />
                {!hasContent && (
                  <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                    Generate a document first, then copy and download buttons will activate.
                  </p>
                )}
              </div>

              <div
                className={`max-h-[min(72vh,900px)] overflow-y-auto overflow-x-hidden rounded-3xl border ${
                  isDark ? 'border-white/10 bg-slate-950/40' : 'border-slate-200/80 bg-white'
                }`}
              >
                <RichTextEditor value={documentContent} onChange={setDocumentContent} isDark={isDark} />
              </div>

              {!hasContent && !isLoading && (
                <p className={`mt-4 text-center text-sm ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  Generated content will appear here after you click &quot;Generate document&quot;.
                </p>
              )}
            </div>
          </section>
        </div>
      </main>

      <div className={`fixed bottom-0 left-0 right-0 z-40 flex justify-center py-2 backdrop-blur-xl ${isDark ? 'bg-slate-950/55' : 'bg-white/75'}`}>
        <Navbar isDark={isDark} />
      </div>
    </div>
  );
}
