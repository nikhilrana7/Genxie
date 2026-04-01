export function getPlainTextFromHtml(html) {
  if (typeof window === 'undefined' || !html) return '';
  const tmp = document.createElement('div');
  tmp.innerHTML = html;
  return tmp.textContent || tmp.innerText || '';
}

export function countCharactersPlain(html) {
  return getPlainTextFromHtml(html).length;
}

export function countWordsPlain(html) {
  const text = getPlainTextFromHtml(html).trim();
  if (!text) return 0;
  return text.split(/\s+/).filter(Boolean).length;
}
