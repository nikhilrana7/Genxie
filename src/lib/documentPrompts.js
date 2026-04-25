import { DOCUMENT_PROMPTS as DOCUMENT_TYPE_PROMPTS } from './prompts/documentTypes/index';
import { TONE_PROMPTS } from './prompts/tones/index';
import { LENGTH_PROMPTS } from './prompts/lengths/index';

function getPromptMapEntry(map, key, fallbackKey) {
  const normalizedKey = String(key || fallbackKey || '').trim().toLowerCase();
  return map[normalizedKey] || map[String(fallbackKey || '').trim().toLowerCase()];
}

export function getDocumentStyleGuide(documentType = 'Report') {
  return getPromptMapEntry(DOCUMENT_TYPE_PROMPTS, documentType, 'report');
}

export function getToneGuide(tone = 'Formal') {
  return getPromptMapEntry(TONE_PROMPTS, tone, 'formal');
}

export function getLengthGuide(length = 'medium') {
  return getPromptMapEntry(LENGTH_PROMPTS, length, 'medium');
}

function buildBulletList(items) {
  return items.filter(Boolean).map((item) => `- ${item}`).join('\n');
}

export function buildDocumentPrompt({
  prompt,
  pages,
  documentType = 'Report',
  tone = 'Formal',
  length = 'medium',
  titleHint = '',
}) {
  const styleGuide = getDocumentStyleGuide(documentType);
  const toneGuide = getToneGuide(tone);
  const lengthGuide = getLengthGuide(length);
  const pageCount = Number.isFinite(Number(pages)) && Number(pages) > 0 ? Number(pages) : lengthGuide.pages;
  const wordsPerPage = 500;
  const totalWords = pageCount * wordsPerPage;
  const titleLine = titleHint?.trim()
    ? `Preferred document title: ${titleHint.trim()}. Use it as the main <h1> when appropriate.`
    : '';
  const docSpecific = buildBulletList([
    styleGuide.focus,
    styleGuide.promptNote,
    `Preferred sections: ${styleGuide.preferredSections.join(', ')}.`,
  ]);
  const toneSpecific = buildBulletList([
    toneGuide.focus,
    toneGuide.promptNote,
    `Use this tone style: ${toneGuide.instructions}.`,
  ]);
  const lengthSpecific = buildBulletList([
    lengthGuide.focus,
    lengthGuide.promptNote,
    `Target length: ${lengthGuide.words} words for ${lengthGuide.pages} page${lengthGuide.pages > 1 ? 's' : ''}.`,
  ]);

  return `You are a precise professional document writer.

Document type: ${documentType}
Tone: ${tone}
Length: ${length}
${titleLine}

Task:
${String(prompt || '').trim()}

Style guidance:
${docSpecific}

Tone guidance:
${toneSpecific}

Length guidance:
${lengthSpecific}

Output rules:
- Return HTML only. Do not use markdown fences, commentary, or code blocks.
- Use a single <h1> for the title, <h2> for major sections, <p> for paragraphs, and <ul>/<li> for lists.
- Keep the writing natural, specific, and usable for editing and export.
- Avoid placeholder text, filler phrasing, and repeated sentences.
- Match the intended document type closely.
- Insert <div class="page-break"></div> at natural breaks when the document is long.
- For resumes, keep the content ATS-friendly and avoid tables.
- For academic formats like reports, synopsis, and abstracts, use a clear formal structure.
`;
}

export function buildSystemPrompt(documentType = 'Report') {
  const styleGuide = getDocumentStyleGuide(documentType);

  return `You generate clean, well-structured HTML documents.

Follow these constraints:
- Output only HTML content.
- Keep the result readable and consistent.
- Do not explain your answer.
- Do not wrap the output in markdown code fences.
- ${styleGuide.focus}`;
}

