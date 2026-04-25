import axios from 'axios';
import { buildDocumentPrompt, buildSystemPrompt } from '../../lib/documentPrompts';
import {
  cleanGeneratedHtml,
  extractTitleFromHtml,
  getDocumentFontFamily,
  wrapGeneratedHtml,
} from '../../lib/documentGeneration';

function normalizeMode(value) {
  const normalized = String(value || process.env.AI_PROVIDER || 'hybrid').toLowerCase();
  if (['gemini', 'ollama', 'hybrid'].includes(normalized)) return normalized;
  return 'hybrid';
}

function getGeminiModelCandidates() {
  const preferredModel = process.env.GEMINI_MODEL;
  return [
    preferredModel,
    'gemini-1.5-flash',
    'gemini-1.5-flash-001',
    'gemini-2.0-flash',
  ].filter(Boolean);
}

async function callOllamaModel({
  baseUrl,
  model,
  instructionText,
  documentType,
  temperature = 0.7,
}) {
  const response = await fetch(`${baseUrl}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model,
      stream: false,
      messages: [
        { role: 'system', content: buildSystemPrompt(documentType) },
        { role: 'user', content: instructionText },
      ],
      options: {
        temperature: Number.isFinite(temperature) ? temperature : 0.7,
      },
    }),
  });

  if (!response.ok) {
    const errorPayload = await response.json().catch(() => null);
    const err = new Error(`Ollama (${model}) request failed with status ${response.status}.`);
    err.status = response.status;
    err.upstream = errorPayload;
    throw err;
  }

  const data = await response.json();
  const text =
    data?.message?.content ||
    data?.response ||
    data?.choices?.[0]?.message?.content ||
    '';

  if (!String(text).trim()) {
    const err = new Error(`Ollama (${model}) returned empty content.`);
    err.upstream = data;
    throw err;
  }

  return { text, upstream: data };
}

async function callGeminiModel({ apiKey, model, instructionText }) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
  const requestBody = {
    contents: [
      {
        parts: [{ text: instructionText }],
      },
    ],
  };

  const response = await axios.post(url, requestBody, {
    headers: { 'Content-Type': 'application/json' },
    params: { key: apiKey },
  });

  const text = response?.data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
  if (!String(text).trim()) {
    const err = new Error(`Gemini model ${model} returned empty content.`);
    err.upstream = response?.data;
    throw err;
  }

  return { text, upstream: response.data };
}

async function getGenerationResult({ prompt, pages, documentType, tone, title, mode, length }) {
  const instructionText = buildDocumentPrompt({
    prompt,
    pages,
    documentType,
    tone,
    length,
    titleHint: title,
  });

  const normalizedMode = normalizeMode(mode);
  const ollamaBaseUrl = (process.env.OLLAMA_BASE_URL || 'http://localhost:11434').replace(/\/$/, '');
  const primaryModel = process.env.OLLAMA_MODEL || 'mistral:7b';
  const secondaryModel = process.env.OLLAMA_FALLBACK_MODEL || 'phi3:mini';
  const ollamaTemperature = Number(process.env.OLLAMA_TEMPERATURE || 0.7);
  const apiKey = process.env.GEMINI_API_KEY || process.env.NEXT_PUBLIC_GEMINI_API_KEY;
  const geminiModels = getGeminiModelCandidates();

  const attempts = [];

  const tryOllama = async (model) => {
    try {
      const result = await callOllamaModel({
        baseUrl: ollamaBaseUrl,
        model,
        instructionText,
        documentType,
        temperature: ollamaTemperature,
      });
      return { ...result, provider: 'ollama', model };
    } catch (error) {
      attempts.push({ provider: 'ollama', model, error });
      return null;
    }
  };

  const tryGemini = async (model) => {
    if (!apiKey) {
      attempts.push({
        provider: 'gemini',
        model,
        error: new Error('Missing Gemini API key. Set GEMINI_API_KEY or NEXT_PUBLIC_GEMINI_API_KEY.'),
      });
      return null;
    }

    try {
      const result = await callGeminiModel({
        apiKey,
        model,
        instructionText,
      });
      return { ...result, provider: 'gemini', model };
    } catch (error) {
      attempts.push({ provider: 'gemini', model, error });
      return null;
    }
  };

  if (normalizedMode === 'gemini') {
    for (const model of geminiModels) {
      const result = await tryGemini(model);
      if (result) return result;
    }
  } else if (normalizedMode === 'ollama') {
    const primary = await tryOllama(primaryModel);
    if (primary) return primary;

    const backup = await tryOllama(secondaryModel);
    if (backup) return backup;
  } else {
    const primary = await tryOllama(primaryModel);
    if (primary) return primary;

    const backup = await tryOllama(secondaryModel);
    if (backup) return backup;

    for (const model of geminiModels) {
      const result = await tryGemini(model);
      if (result) return result;
    }
  }

  const finalError = new Error('All AI providers failed to generate the document.');
  finalError.attempts = attempts.map(({ provider, model, error }) => ({
    provider,
    model,
    status: error?.status || error?.response?.status,
    message: error?.message || 'Unknown error',
    upstream: error?.upstream || error?.response?.data,
  }));
  finalError.upstream = attempts.at(-1)?.error?.upstream || attempts.at(-1)?.error?.response?.data;
  throw finalError;
}

export const getFormattedDocument = async (prompt, pages, options = {}) => {
  const { documentType, tone, title, provider, length } = options;

  try {
    const result = await getGenerationResult({
      prompt,
      pages,
      documentType,
      tone,
      title,
      mode: provider,
      length,
    });

    const processedText = cleanGeneratedHtml(result.text);
    const styledHtml = wrapGeneratedHtml(processedText, getDocumentFontFamily(documentType));
    const extractedTitle = extractTitleFromHtml(result.text, 'Generated Document');

    return {
      formattedText: styledHtml,
      title: extractedTitle,
    };
  } catch (error) {
    const err = new Error(error?.message || 'Document generation failed.');
    err.cause = error;
    err.attempts = error?.attempts;
    err.status = error?.status || error?.response?.status;
    err.upstream = error?.upstream || error?.response?.data;
    throw err;
  }
};

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST']);
    return res.status(405).json({ error: `Method ${req.method} Not Allowed` });
  }

  const { prompt, pages, documentType, tone, title, length, provider } = req.body || {};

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
      provider: typeof provider === 'string' ? provider : '',
      length: typeof length === 'string' ? length : 'medium',
    });
    return res.status(200).json(result);
  } catch (error) {
    const status = typeof error?.status === 'number' ? error.status : undefined;
    return res.status(500).json({
      error: 'Failed to generate the document',
      details: error?.message || 'Unknown error',
      attempts: error?.attempts,
      upstreamStatus: status,
      upstream: error?.upstream,
    });
  }
}
