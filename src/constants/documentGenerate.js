export const DOCUMENT_TYPES = [
  'Report',
  'Essay',
  'Letter',
  'Resume',
  'Notes',
  'Abstract',
  'Synopsis',
  'Article',
];

export const TONE_OPTIONS = [
  { value: 'Formal', label: 'Formal' },
  { value: 'Informal', label: 'Informal' },
  { value: 'Technical', label: 'Technical' },
  { value: 'Creative', label: 'Creative' },
];

/**
 * Maps UX length to approximate A4 pages for the API (500 words/page heuristic).
 */
export const LENGTH_OPTIONS = [
  { value: 'short', label: 'Short (~1 page)', pages: 1 },
  { value: 'medium', label: 'Medium (~2 pages)', pages: 2 },
  { value: 'long', label: 'Long (~4 pages)', pages: 4 },
];

export function pagesForLength(lengthValue) {
  const found = LENGTH_OPTIONS.find((l) => l.value === lengthValue);
  return found ? found.pages : 1;
}
