import axios from 'axios';

function buildGenerationInstructions({
  prompt,
  pages,
  documentType = 'Report',
  tone = 'Formal',
  titleHint = '',
}) {
  const wordsPerPage = 500;
  const totalWords = pages * wordsPerPage;
  const titleLine = titleHint?.trim()
    ? `Preferred document title (use as <h1> unless inappropriate): ${titleHint.trim()}.`
    : '';

  return `You are a professional document writer.

Document type: ${documentType}
Writing tone: ${tone}
${titleLine}

User request / topic:
${prompt.trim()}

Requirements:
- Output a single well-formatted document using HTML only (no markdown fences).
- Use: an <h1> for the main title, <h2> for major sections, <p> for paragraphs, <ul>/<li> where lists help.
- Match the requested tone (${tone}) and document type (${documentType}).
- Target roughly ${totalWords} words total (about ${pages} A4 pages at ~${wordsPerPage} words per page).
- Include: introduction, several substantive sections, and a conclusion appropriate for ${documentType}.
- Approximately every ${wordsPerPage} words, insert: <div class="page-break"></div> for natural pagination.
- Ensure strong readability and coherent flow.`;
}

// Helper function to generate a formatted document
export const getFormattedDocument = async (prompt, pages, options = {}) => {
  const { documentType, tone, title } = options;

  // Prefer a server-only key. Fall back to NEXT_PUBLIC_* for legacy setups.
  const apiKey = process.env.GEMINI_API_KEY || process.env.NEXT_PUBLIC_GEMINI_API_KEY;
  // Default preference: gemini-1.5-flash (cost-efficient). Override with GEMINI_MODEL in `.env.local`.
  const preferredModel = process.env.GEMINI_MODEL;
  const modelCandidates = [
    preferredModel,
    'gemini-1.5-flash',
    'gemini-1.5-flash-001',
    'gemini-2.0-flash',
  ].filter(Boolean);

  if (!apiKey) {
    const err = new Error('Missing Gemini API key. Set GEMINI_API_KEY (recommended) or NEXT_PUBLIC_GEMINI_API_KEY.');
    err.code = 'MISSING_GEMINI_API_KEY';
    throw err;
  }

  try {
    const instructionText = buildGenerationInstructions({
      prompt,
      pages,
      documentType,
      tone,
      titleHint: title,
    });

    const requestBody = {
      contents: [
        {
          parts: [{ text: instructionText }],
        },
      ],
    };

    let response;
    let lastError;

    for (const model of modelCandidates) {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
      try {
        response = await axios.post(url, requestBody, {
          headers: { 'Content-Type': 'application/json' },
          params: { key: apiKey },
        });
        break;
      } catch (e) {
        lastError = e;
        // If model not found, try the next candidate.
        if (e?.response?.status === 404) continue;
        throw e;
      }
    }

    if (!response) throw lastError || new Error('Gemini API request failed.');

    if (response.data && response.data.candidates && response.data.candidates[0].content) {
      const formattedText = response.data.candidates[0].content.parts[0].text;

      // Add formatting for the synopsis
      if (String(prompt).toLowerCase().includes('synopsis') || documentType === 'Synopsis') {
        const sections = [
          'Introduction',
          'Problem Statement',
          'Literature Review',
          'Proposed Solution',
          'Project Scope',
          'Modules and Functionalities',
          'Expected Results',
          'Conclusion'
        ];
        const formattedSections = sections.map(section => `<h2>${section}</h2><p>${formattedText}</p>`).join('');
        const styledHtml = `<div style="font-family: Times New Roman; line-height: 1.5; margin: 1 inch;">${formattedSections}</div>`;
        
        return {
          formattedText: styledHtml,
          title: 'Generated Synopsis',
        };
      }

      const processedText = formattedText
  .replace(/<div class="page-break"><\/div>/g, '<p class="page-break">&nbsp;</p>')
  .replace(/<h1>(.*?)<\/h1>/g, '<h1 class="text-3xl font-bold mb-4">$1</h1>')
  .replace(/<h2>(.*?)<\/h2>/g, '<h2 class="text-2xl font-bold mb-3">$1</h2>')
  .replace(/<p>/g, '<p class="mb-4">')
  .replace(/```html/g, '')
  .replace(/```/g, ''); 

        

      const styledHtml = `
        <div style="font-family: Arial, sans-serif; line-height: 1.6;">
          ${processedText}
        </div>
      `;

      const titleMatch = formattedText.match(/<h1.*?>(.*?)<\/h1>/);
      const title = titleMatch ? titleMatch[1] : 'Generated Document';

      return {
        formattedText: styledHtml,
        title: title,
      };
    } else {
      throw new Error('Unexpected response structure');
    }
  } catch (error) {
    // Preserve as much upstream error context as possible for debugging.
    const status = error?.response?.status;
    const data = error?.response?.data;
    const message = status
      ? `Gemini API request failed with status ${status}.`
      : 'Gemini API request failed.';

    const err = new Error(message);
    err.cause = error;
    err.status = status;
    err.upstream = data;
    throw err;
  }
};

// API route handler
export default async function handler(req, res) {
    if (req.method === 'POST') {
    const { prompt, pages, documentType, tone, title, length } = req.body || {};

    const trimmed = typeof prompt === 'string' ? prompt.trim() : '';
    let pageCount = Number(pages);
    if (!Number.isFinite(pageCount) || pageCount < 1) {
      const len = typeof length === 'string' ? length : '';
      const map = { short: 1, medium: 2, long: 4 };
      pageCount = map[len] ?? 1;
    }

    if (!trimmed) {
      return res.status(400).json({ error: 'Please enter a description or prompt for your document.' });
    }

    try {
      const result = await getFormattedDocument(trimmed, pageCount, {
        documentType: documentType || 'Report',
        tone: tone || 'Formal',
        title: typeof title === 'string' ? title : '',
      });
      return res.status(200).json(result);
    } catch (error) {
      const status = typeof error?.status === 'number' ? error.status : undefined;
      return res.status(500).json({
        error: 'Failed to generate the document',
        details: error?.message || 'Unknown error',
        upstreamStatus: status,
        upstream: error?.upstream,
      });
    }
  } else {
    res.setHeader('Allow', ['POST']);
    return res.status(405).json({ error: `Method ${req.method} Not Allowed` });
  }
}
