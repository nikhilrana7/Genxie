

## Abstract (≤ 300 words)

Genxie is an **AI‑powered document generation** web application built with **Next.js (pages router)** and **React 18**. User instructions are turned into **structured HTML** via **Google Gemini**, exposed through a **server route** (`src/pages/api/gemini.js`). The system follows a **document-first pipeline**: the model outputs HTML (headings, paragraphs, lists, page-break hints), which **Quill** displays for editing, then **PDF**, **DOCX**, or **TXT** export.

The current build adds **parameterized generation**: **document type**, **tone**, and **length** (mapped to pages with a **~500 words/page** heuristic); an optional **title** guides the `<h1>`. The client **`fetch`**es `/api/gemini`; the server builds instructions, calls Gemini **REST** with **Axios**, and post-processes HTML—including a **synopsis** mode when the type or prompt indicates it. **Model fallback** (`GEMINI_MODEL`, then flash variants) and **detailed error JSON** improve robustness.

**Document Studio** (`DocumentGenerate.js`) uses **`GenerateFormPanel`**, **`StatusBanner`**, **`OutputActions`**, **`ExportFilenameField`**, and **`RichTextEditor`**. **`documentStats`** provides word/character counts; **`documentExport.js`** handles exports; **`filenameUtils`** sanitizes filenames; **`NewDocumentContext`** drives **new-document** confirmation on the generator page; the header toggles **dark mode**.

This report covers requirements, architecture, modules, API behaviour, security, testing, and limits—**aligned with the implemented code**.

---

## Acknowledgement

We express our sincere gratitude to our project guide and department faculty for their continuous guidance and encouragement. We also acknowledge the open‑source ecosystem—particularly the maintainers of Next.js, React, Tailwind CSS, Quill, and document export libraries—which enabled rapid development of this platform. Finally, we thank our peers and testers for providing valuable feedback on usability and performance during development iterations.

---

## Table of Contents (ToC)

1. Introduction  
2. Problem Statement and Motivation  
3. Objectives  
4. Literature Survey and Related Work  
5. System Requirements  
6. Technology Stack and Tools  
7. System Architecture and Design  
8. Module‑Wise Design and Implementation  
9. Data Flow Diagrams (DFD) and UML Descriptions  
10. Security, Privacy, and Reliability Considerations  
11. Testing Strategy and Observations  
12. Results and Discussion  
13. Limitations  
14. Future Enhancements  
15. Conclusion  
16. Team Roles and Contributions  
17. References  
18. Appendix A — API Summary and File Index  

---

## 1. Introduction

### 1.1 Background and Context

Academic and professional writing increasingly intersects with **large language models (LLMs)**. However, raw text from a chat interface rarely satisfies submission requirements: reviewers expect **predictable structure** (title, sections, conclusions), **consistent tone**, and **deliverable formats** (PDF, DOCX). Bridging “prompt” and “document” requires not only generation but also **rendering**, **editing**, and **deterministic export**—a gap that motivates integrated authoring tools rather than isolated generative widgets.

### 1.2 Problem Domain

Genxie targets users who must produce **structured documents** (reports, essays, letters, synopses, abstracts, notes) under time pressure. The central engineering question is how to **constrain** generative output so that it remains **HTML-addressable** (parsable by DOM APIs and rich editors) while allowing **user control** over length, tone, and genre—without forcing users to master multiple tools.

### 1.3 Project Overview (As Implemented in the Current Codebase)

Genxie is a **single Next.js application** comprising:

| Layer | Responsibility | Key locations |
|--------|----------------|---------------|
| **Presentation** | Landing marketing UI; **Document Studio** layout; dark mode; bottom nav | `LandingPage.js`, `DocumentGenerate.js`, `Navbar.js` |
| **Composition** | Form panel, status banners, export row, filename field | `src/components/document/*` |
| **State / context** | New-document confirmation flow | `NewDocumentContext.js`, `_app.js` |
| **Client logic** | Stats, clipboard copy, export orchestration | `documentStats.js`, `documentExport.js`, `filenameUtils.js` |
| **Server** | Gemini integration, instruction building, HTML cleanup | `api/gemini.js` |
| **Editing** | WYSIWYG HTML via Quill | `RichTextEditor.js` |

The **intermediate representation** for the document is **HTML string state** (`documentContent`) held in React and passed to Quill as a controlled value—this is the linchpin that connects AI output, human edits, and export converters.

### 1.4 Scientific and Engineering Contribution (Prototype Level)

At B.Tech scope, Genxie demonstrates: (i) **prompt structuring** as a software engineering artifact (`buildGenerationInstructions`); (ii) **operational robustness** (model fallback, upstream error surfacing); (iii) **separation of concerns** (constants for types/tones/lengths; pure helpers for stats and filenames); (iv) **accessible UX** (toolbar `title`/`aria-label` hints, confirmation dialog for destructive “new document”). These aspects are documented in later chapters with direct references to modules.

---

## 2. Problem Statement and Motivation

### 2.1 Problem Statement

Users need to **author structured documents quickly**, but face:

- **Time cost** of drafting from scratch.  
- **Formatting friction** when moving from AI plain text to institutional layouts.  
- **Tool fragmentation**: generation in one app, editing in another, export in a third.  
- **Unstructured LLM output** when the system does not constrain markup or metadata.

### 2.2 Motivation

Genxie unifies **generation → edit → export** in one workflow. Motivation is reinforced by implementation choices: **HTML output** for interoperability, **Quill** for familiar editing, **client-side export** to avoid server-side document storage in the prototype, and **explicit parameters** (type, tone, length) so the user’s intent is reflected in the **server-side instruction string**, not only in free-form prompt text.

---

## 3. Objectives

### 3.1 Primary Objective

To design and develop **Genxie**, an AI‑powered document generation platform that produces **structured HTML documents** from user input, supports **in-app refinement**, and enables **download** in **PDF**, **DOCX**, and **TXT**, with **clipboard copy** of plain text.

### 3.2 Implementation-Aligned Objectives

- **AI integration**: Call Google **Gemini** `generateContent` from a Next.js API route; prefer **`GEMINI_API_KEY`**; support **model list fallback**.  
- **Instruction design**: Include **document type**, **tone**, **title hint**, **page-derived word budget**, and **HTML-only** constraints.  
- **Rich editing**: Quill with **custom image handler**, expanded **toolbar accessibility hints**, **A4-like** editor dimensions.  
- **Export subsystem**: Shared **`documentExport.js`**—PDF via **`pdf-lib`** (wrap + pagination), DOCX via **`docx`**, TXT via stripped plain text.  
- **UX**: **Length** as short/medium/long; **inline validation**; **success/error** banners; **word/character** counts; **sanitized export basename**; **New Document** confirmation when already on the generator page.

---

## 4. Literature Survey and Related Work

### 4.1 AI-Assisted Authoring

Research and products increasingly treat LLMs as **components** in larger systems. Genxie follows the pattern of **structured prompting** (instructions + constraints) rather than unconstrained chat, aligning with practice in technical writing assistants.

### 4.2 Rich Text in Web Applications

**Quill** provides a proven model-delta editing experience in React via **react-quill**. Genxie uses **dynamic import with `ssr: false`** to avoid server-side DOM dependencies—standard for browser-only editors.

### 4.3 Document Export

**PDF**: Programmatic layout (used here) trades perfect WYSIWYG fidelity for **determinism** and **no canvas snapshot dependency**. **DOCX**: The `docx` library builds a **paragraph graph** from simplified HTML—adequate for headings, paragraphs, and bullet lines in the prototype.

---

## 5. System Requirements

### 5.1 Functional Requirements (Derived from Code)

| ID | Requirement | Implementation |
|----|-------------|----------------|
| FR1 | User can view a **landing page** and navigate to generation | `LandingPage.js`, `AnimatedButton` → `/DocumentGenerate` |
| FR2 | User can enter **title** (optional), **prompt** (required), **document type**, **tone**, **length** | `GenerateFormPanel.js`, `constants/documentGenerate.js` |
| FR3 | System sends **POST `/api/gemini`** with `prompt`, `pages` (from length), `documentType`, `tone`, `title` | `DocumentGenerate.js` |
| FR4 | System displays **loading** state during generation | `LoadingSpinner`, `isLoading` |
| FR5 | System shows **success** or **error** messages; errors may surface **upstream Gemini messages** | `StatusBanner`, `formatApiError` |
| FR6 | User can **edit** HTML in Quill; **word/character** counts update | `RichTextEditor`, `documentStats.js` |
| FR7 | User can **copy plain text** to clipboard | `stripHtmlToText`, `navigator.clipboard` |
| FR8 | User can **download PDF, DOCX, TXT** with a **sanitized base name** | `ExportFilenameField`, `resolvedExportBase`, `documentExport.js` |
| FR9 | User can toggle **dark mode** | `document.documentElement.classList` |
| FR10 | User can start a **new document**; on `/DocumentGenerate`, a **confirmation** appears before reload | `Navbar`, `NewDocumentContext`, `GenerateFormPanel` |
| FR11 | **Synopsis-style** layout when type is Synopsis or prompt contains “synopsis” | `getFormattedDocument` in `api/gemini.js` |

### 5.2 Non-Functional Requirements

- **Usability**: Clear split between **Create document** (left) and **Output** (right); dismissible banners; tooltips on export buttons (via `OutputActions` + `title`).  
- **Maintainability**: Constants and pure libs decoupled from UI.  
- **Observability**: API errors include `upstream` payload when available.  
- **Security**: API key on server; see Chapter 10.

---

## 6. Technology Stack and Tools (Actual)

Per `package.json` and imports in source files.

### 6.1 Framework and Runtime

- **Next.js** `^15.0.0` — pages under `src/pages/`.  
- **React** / **React DOM** `^18`.

### 6.2 Styling and Motion

- **Tailwind CSS** `^3.4.14`, **PostCSS**, **Autoprefixer**.  
- **Framer Motion** — bottom navbar hover/scale.  
- **Lucide React** — icons (landing, studio header, output actions).  
- **classnames** / **clsx** / **tailwind-merge** — available for conditional styling.

### 6.3 Rich Text

- **quill** `^2.0.2`, **react-quill** `^2.0.0`.

### 6.4 AI and HTTP

- **Axios** — server-side calls to Gemini REST API.  
- **`@google/genai`** is listed in `package.json`; the **active** server path uses **REST + Axios** in `api/gemini.js` (SDK may be reserved for future migration).

### 6.5 Export and Files

- **pdf-lib**, **docx**, **file-saver**.  
- Additional packages present (e.g., **html-to-docx**, **mammoth**, **jspdf**) are **not** required by the current `documentExport.js` implementation path.

### 6.6 Fonts and Assets

- **@fontsource/** packages, **Font Awesome** — available for global typography/branding (`_document.js` may link fonts).

---

## 7. System Architecture and Design

### 7.1 High-Level Architecture

```mermaid
flowchart LR
  subgraph client [Browser]
    LP[LandingPage]
    DG[DocumentGenerate]
    CTX[NewDocumentContext]
    RTE[RichTextEditor]
    EXP[documentExport]
  end
  subgraph server [Next.js Server]
    API["/api/gemini"]
    GFX[getFormattedDocument]
  end
  subgraph ext [External]
    GEM[Gemini API]
  end
  LP --> DG
  DG --> API
  API --> GFX
  GFX --> GEM
  GEM --> GFX
  GFX --> API
  API --> DG
  DG --> RTE
  DG --> EXP
  CTX --> DG
```

*Textual equivalent (e.g. for Word diagrams):* Browser UI → `POST /api/gemini` → `getFormattedDocument` → Gemini `generateContent` → JSON `{ formattedText, title }` → React state → Quill editor and export/download actions. `NewDocumentContext` links the bottom navbar to the inline confirmation on `/DocumentGenerate`.

### 7.2 Component and Data Flow (Generation)

1. User submits **prompt** and parameters in **`GenerateFormPanel`**.  
2. **`pagesForLength(length)`** maps short/medium/long → **1 / 2 / 4** pages (`constants/documentGenerate.js`).  
3. **`fetch('/api/gemini')`** sends JSON body.  
4. **`getFormattedDocument`** builds instructions, loops **model candidates** until success or non-404 error.  
5. Response **`formattedText`** + **`title`** update React state; editor re-renders.  
6. Exports read **`documentContent`** and **`resolvedExportBase`** (title or manual export name, sanitized).

### 7.3 Context: New Document Flow

**`NewDocumentProvider`** wraps the app in `_app.js`. **`Navbar`** calls **`requestNewDocument`** when the route is `/DocumentGenerate`; the panel shows a **confirmation** (`role="dialog"`). **Confirm** executes **`window.location.assign('/DocumentGenerate')`** to reset state; **cancel** dismisses. This is a deliberate **full reload** trade-off for simplicity.

### 7.4 Deployment Model

Single deployable Next.js app: API routes as **serverless functions** on Vercel-like hosts, or Node server for `next start`.

---

## 8. Module‑Wise Design and Implementation (Code‑Accurate)

### 8.1 Directory Structure (Current)

- `src/pages/` — `index.js`, `LandingPage.js`, `DocumentGenerate.js`, `_app.js`, `_document.js`, `api/gemini.js`  
- `src/components/` — shared UI; `document/` subfolder for studio modules  
- `src/context/` — `NewDocumentContext.js`  
- `src/constants/` — `documentGenerate.js` (types, tones, length map)  
- `src/lib/` — `documentExport.js`, `documentStats.js`, `filenameUtils.js` (legacy `gemini.js` contains commented/old helpers)

### 8.2 Constants Module (`src/constants/documentGenerate.js`)

- **`DOCUMENT_TYPES`**: Report, Essay, Letter, Resume, Notes, Abstract, Synopsis, Article.  
- **`TONE_OPTIONS`**: Formal, Informal, Technical, Creative.  
- **`LENGTH_OPTIONS`**: short (~1 page), medium (~2), long (~4), each with **`pages`** integer.  
- **`pagesForLength(value)`**: resolves dropdown value → page count for the API.

### 8.3 API Module (`src/pages/api/gemini.js`)

#### 8.3.1 `buildGenerationInstructions`

Builds a single **natural-language specification** including:

- **Role**: “You are a professional document writer.”  
- **Document type** and **tone** (injected verbatim).  
- **Optional title hint** for `<h1>` alignment.  
- **User request** body.  
- **Requirements**: HTML-only; `<h1>` / `<h2>` / `<p>` / `<ul>`/`<li>`; approximate **total word count** = `pages × 500`; **page-break divs** roughly every 500 words; introduction, sections, conclusion.

#### 8.3.2 `getFormattedDocument(prompt, pages, options)`

- **API key**: `process.env.GEMINI_API_KEY || process.env.NEXT_PUBLIC_GEMINI_API_KEY`. Missing key throws **`MISSING_GEMINI_API_KEY`**.  
- **Models**: `[process.env.GEMINI_MODEL, 'gemini-1.5-flash', 'gemini-1.5-flash-001', 'gemini-2.0-flash']` filtered; on **404**, tries next model.  
- **Synopsis branch**: If `prompt` contains `"synopsis"` (case-insensitive) **or** `documentType === 'Synopsis'`, wraps content in **fixed section headings** (Introduction, Problem Statement, …) with Times New Roman styling—**note**: the same generated block is repeated under each section in the current implementation (a known limitation).  
- **Default branch**: Regex replacements for page breaks, Tailwind-style classes on `h1`/`h2`, `p` spacing, strip markdown fences; wrap in Arial container; **title** from first `<h1>` or default **"Generated Document"**.

#### 8.3.3 HTTP Handler

- **POST** only; **405** otherwise.  
- Reads **`prompt`, `pages`, `documentType`, `tone`, `title`, `length`**.  
- **Page count**: if `pages` invalid, maps **`length`** string → short=1, medium=2, long=4, else 1.  
- **400** if prompt empty (user-facing message).  
- **500** JSON includes **`details`**, **`upstreamStatus`**, **`upstream`** when available.

### 8.4 Document Studio Page (`src/pages/DocumentGenerate.js`)

- **State**: `documentTitle`, `prompt`, `documentType`, `tone`, `length`, `documentContent`, loading, validation, status messages, `isDark`, `copyDone`, `exportFileName`.  
- **Derived**: `wordCount`, `charCount`, `resolvedExportBase` = `sanitizeFileBase(exportFileName || documentTitle || 'document')`.  
- **Generation**: `setValidationError` / `setStatusError` cleared; **`pagesForLength(length)`**; **`fetch`** with full body; **`formatApiError`** parses `upstream.error.message` or `details` or `error`.  
- **Exports**: `exportHtmlToPdf`, `exportHtmlToDocx`, `downloadPlainText` with **`resolvedExportBase`**.  
- **Layout**: Header with **dark toggle**; main **12-column grid**; fixed **Navbar** at bottom.

### 8.5 UI Subcomponents (`src/components/document/`)

| Component | Role |
|-----------|------|
| **`GenerateFormPanel`** | Title input, prompt textarea, type/tone/length selects, generate/clear, validation, loading spinner, **new-document confirmation** UI |
| **`StatusBanner`** | Success (emerald) / error (red) with optional dismiss |
| **`OutputActions`** | Copy, .txt, PDF, DOCX; disabled when no content; **“Copied!”** feedback |
| **`ExportFilenameField`** | Optional override for download basename |
| **`LoadingSpinner`** | Accessible loading indicator |

### 8.6 Libraries: Stats and Filenames

- **`documentStats.js`**: `getPlainTextFromHtml` via temporary `div`; `countWordsPlain`, `countCharactersPlain`.  
- **`filenameUtils.js`**: `sanitizeFileBase` removes unsafe characters, collapses spaces, caps length (120 chars).

### 8.7 Export Subsystem (`src/lib/documentExport.js`)

- **PDF**: `PDFDocument.create`, Helvetica, margin 30pt, **word-wrap** via measured width; traverses **top-level** element nodes (`H1`–`H3`, `P`, `UL`/`LI`); new page when `yOffset` insufficient.  
- **DOCX**: `parseHtmlToDocx` maps same tag subset to `Paragraph` / `TextRun`; bullet lines use `•` prefix.  
- **TXT**: `downloadPlainText` → **UTF-8** blob via `file-saver`.

### 8.8 Rich Text Editor (`src/components/RichTextEditor.js`)

- **SSR**: `dynamic(..., { ssr: false })`.  
- **Toolbar**: Headers 1–3, bold/italic/underline/strike, blockquote, code-block, lists, indent, sub/superscript, color/background, font, size, link, image, align, clean.  
- **`applyQuillToolbarHints`**: Sets **`title`** and **`aria-label`** on toolbar controls for accessibility.  
- **Image handler**: File input → **FileReader** `readAsDataURL` → `insertEmbed`.  
- **Layout**: ~**A4** mm dimensions on wrapper.

### 8.9 Navigation (`src/components/Navbar.js`)

- **Home** → `router.push('/')`.  
- **New Document** → if on `/DocumentGenerate`, opens confirm via context; else navigates to generator.

### 8.10 Landing Page (`src/pages/LandingPage.js`)

- Hero, **feature cards** (AI, edit, export), **document type** examples, **`CardSpotlight`**, **`AnimatedButton`**, bottom **`Navbar`**.

---

## 9. Data Flow Diagrams (DFD) and UML Descriptions

### 9.1 DFD Level 0

**Entities**: User; Gemini API. **System**: Genxie.  
**Flows**: User → Genxie: prompts + options; Genxie → Gemini: generateContent request; Gemini → Genxie: text; Genxie → User: HTML editor + downloads.

### 9.2 DFD Level 1

| Process | Description |
|---------|-------------|
| **P1** | Capture inputs (title, prompt, type, tone, length) |
| **P2** | Generate document (API route + Gemini) |
| **P3** | Edit and count statistics |
| **P4** | Export / copy |

### 9.3 Use Cases (Extended)

Include **Set export filename**, **Toggle theme**, **Copy plain text**, **Download TXT**, **Confirm new document**.

### 9.4 Sequence (Generation)

User → **GenerateFormPanel** → **DocumentGenerate** → **POST /api/gemini** → **getFormattedDocument** → **Gemini** → JSON → state → **RichTextEditor**.

---

## 10. Security, Privacy, and Reliability Considerations

### 10.1 API Key Handling

- **Preferred**: `GEMINI_API_KEY` (**server-only**, not prefixed with `NEXT_PUBLIC_`).  
- **Legacy**: `NEXT_PUBLIC_GEMINI_API_KEY` still supported—**should not** be relied upon for production secrets because `NEXT_PUBLIC_*` may be exposed to the client bundle if referenced from client code.  
- **Recommendation**: Use only `GEMINI_API_KEY` in deployment; rotate keys if they were ever embedded client-side.

### 10.2 Input Validation and Errors

- Empty prompt → **400** with clear message.  
- Gemini failures → **500** with **`details`**; client **`formatApiError`** prefers upstream message when present.

### 10.3 Content Safety

- Generated HTML is **injected into Quill** and parsed in export via **`innerHTML`**—production systems should add **HTML sanitization** (e.g., DOMPurify) before display to mitigate XSS if the model were ever adversarial or compromised.

### 10.4 Reliability

- **Model fallback** mitigates **404** from deprecated model names.  
- Network failures surface as user-visible **status errors**.

---

## 11. Testing Strategy and Observations

### 11.1 Sample Test Cases

| TC | Action | Expected |
|----|--------|----------|
| TC1 | Empty prompt + Generate | Inline validation message; no fetch |
| TC2 | Valid prompt; length **medium** | `pages`=2 in request; content loads |
| TC3 | Select **Synopsis** type | Synopsis branch in API may activate |
| TC4 | Invalid/missing API key | Error indicates missing key or upstream failure |
| TC5 | Copy text | Plain text in clipboard; “Copied!” transiently |
| TC6 | Export PDF/DOCX/TXT | Files download; names respect **sanitized** base |
| TC7 | Long content in editor | PDF adds pages when `yOffset` exhausted |
| TC8 | New Document on studio page | Confirmation; cancel vs reload |

### 11.2 Observations

- Export fidelity is **limited to mapped tags**; complex Quill HTML may be **simplified** in PDF/DOCX.  
- Synopsis branch **duplicates** full text under each section—acceptable for prototype, weak for final thesis formatting.

---

## 12. Results and Discussion

### 12.1 Achieved Outcomes

The platform delivers **end-to-end** document creation: **parameterized** AI generation, **live** statistics, **multi-format** export, and **accessible** navigation patterns. The **refactored** codebase shows **clear module boundaries** suitable for extension (e.g., sanitization, template library).

### 12.2 Design Discussion

- **HTML IR** balances model flexibility with editor compatibility.  
- **Server-side** generation keeps **secrets** and **instruction templates** off the client.  
- **Full reload** for “new document” trades **state reset** for implementation simplicity.

---

## 13. Limitations (Current Prototype)

- **Export coverage**: PDF/DOCX converters handle a **subset** of HTML; nested structures, tables, and images may not export faithfully.  
- **Synopsis template**: Repeats content under multiple headings; should be replaced with **section-wise generation** or **single-pass structured output**.  
- **Dependencies**: Several document-related packages are **unused** in the active path—increases bundle risk if imported accidentally.  
- **No persistence**: No user accounts or document history.  
- **No automated test suite** in repo (manual QA only).

---

## 14. Future Enhancements



---

## 15. Conclusion

Genxie implements a **coherent** AI document pipeline in Next.js: **structured prompting**, **robust Gemini integration**, **modular UI**, and **deterministic exports**. The **latest** codebase adds **tone/type/length controls**, **TXT export**, **clipboard copy**, **filename safety**, **statistics**, **dark mode**, **inline confirmation** for new documents, and **improved error transparency**—advancing the project from a minimal demo to a **feature-complete student prototype** with a clear roadmap for production hardening.

---

## 16. Team Roles and Contributions

### 16.1 Nikhil — Frontend Development

Landing page UX, **Document Studio** layout, **GenerateFormPanel** / output layout, **dark mode**, integration of **CardSpotlight**, **AnimatedButton**, and visual design with Tailwind.

### 16.2 Aditya — Frontend & Backend Integration

**`fetch`** integration, **`formatApiError`**, **export** and **clipboard** wiring, **`documentStats`**, **`ExportFilenameField`**, coordination with **context** for new document flow.

### 16.3 Anuj — Backend Development

**`getFormattedDocument`**, **`buildGenerationInstructions`**, **model fallback**, **synopsis** branch, **HTML post-processing**, HTTP handler validation and **error payloads**.

---

## 17. References

[1] T. Berners-Lee, R. Fielding, and L. Masinter, “Uniform Resource Identifier (URI): Generic Syntax,” IETF RFC 3986, 2005.  
[2] Vercel, “Next.js Documentation,” https://nextjs.org/docs  
[3] Meta Open Source, “React Documentation,” https://react.dev  
[4] Google, “Gemini API (Generative Language),” Google AI documentation.  
[5] Tailwind Labs, “Tailwind CSS Documentation,” https://tailwindcss.com  
[6] J. F. Kurose and K. W. Ross, “Computer Networking: A Top-Down Approach,” Pearson.  
[7] I. Sommerville, “Software Engineering,” Pearson.  
[8] pdf-lib contributors, “pdf-lib Documentation.”  
[9] docx library documentation.  
[10] Quill.js documentation.  

---

## Appendix A — API Summary and File Index

### A.1 `POST /api/gemini`

**Request body (JSON):**

| Field | Type | Notes |
|-------|------|--------|
| `prompt` | string | Required (trimmed non-empty) |
| `pages` | number | Optional; if invalid, derived from `length` |
| `documentType` | string | Default `Report` |
| `tone` | string | Default `Formal` |
| `title` | string | Optional hint for `<h1>` |
| `length` | string | `short` / `medium` / `long` — used when `pages` invalid |

**Success (200):** `{ formattedText: string, title: string }`  

**Errors:** `400` validation; `405` method; `500` with `details`, optional `upstream`.

### A.2 Core Files (Quick Index)

| File | Purpose |
|------|---------|
| `src/pages/api/gemini.js` | Gemini integration |
| `src/pages/DocumentGenerate.js` | Main studio page |
| `src/constants/documentGenerate.js` | Types, tones, length → pages |
| `src/lib/documentExport.js` | PDF, DOCX, TXT |
| `src/lib/documentStats.js` | Plain text, counts |
| `src/lib/filenameUtils.js` | Safe download names |
| `src/context/NewDocumentContext.js` | New document confirmation |
| `src/components/document/*.js` | Form, banners, actions, filename |
| `src/components/RichTextEditor.js` | Quill editor |

---

*End of report.*
