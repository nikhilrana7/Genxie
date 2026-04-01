/** Removes characters unsafe in file names; trims length. */
export function sanitizeFileBase(name, fallback = 'document') {
  const raw = (name ?? '').trim() || fallback;
  const cleaned = raw.replace(/[/\\?%*:|"<>]/g, '-').replace(/\s+/g, ' ').trim();
  return (cleaned.slice(0, 120) || fallback).replace(/[/\\?%*:|"<>]/g, '-');
}
