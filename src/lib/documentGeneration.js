export function cleanGeneratedHtml(text) {
  return String(text || '')
    .replace(/```html/g, '')
    .replace(/```/g, '')
    .replace(/<div class="page-break"><\/div>/g, '<p class="page-break">&nbsp;</p>')
    .replace(/<h1>(.*?)<\/h1>/g, '<h1 class="text-3xl font-bold mb-4">$1</h1>')
    .replace(/<h2>(.*?)<\/h2>/g, '<h2 class="text-2xl font-bold mb-3">$1</h2>')
    .replace(/<p>/g, '<p class="mb-4">');
}

export function wrapGeneratedHtml(html, fontFamily = 'Arial, sans-serif') {
  return `
    <div style="font-family: ${fontFamily}; line-height: 1.6;">
      ${html}
    </div>
  `;
}

export function getDocumentFontFamily(documentType = 'Report') {
  const type = String(documentType || 'Report').toLowerCase();

  if (type === 'resume') return 'Arial, sans-serif';
  if (type === 'letter') return '"Times New Roman", serif';
  if (type === 'notes') return '"Segoe UI", Arial, sans-serif';
  if (type === 'essay' || type === 'report' || type === 'abstract' || type === 'synopsis' || type === 'article') {
    return '"Times New Roman", serif';
  }

  return 'Arial, sans-serif';
}

export function extractTitleFromHtml(html, fallback = 'Generated Document') {
  const match = String(html || '').match(/<h1.*?>(.*?)<\/h1>/i);
  return match ? match[1] : fallback;
}
