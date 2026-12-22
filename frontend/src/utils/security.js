const CONTROL_CHARS_RE = /[\u0000-\u001F\u007F]/;

/**
 * Prevents open redirects by allowing only safe relative internal routes.
 */
export const sanitizeInternalPath = (rawPath, fallback = '/dashboard') => {
  if (typeof rawPath !== 'string') return fallback;
  const trimmed = rawPath.trim();
  if (!trimmed || CONTROL_CHARS_RE.test(trimmed)) return fallback;
  if (!trimmed.startsWith('/')) return fallback;
  if (trimmed.startsWith('//') || trimmed.includes('\\') || trimmed.includes('://')) {
    return fallback;
  }
  return trimmed;
};

/**
 * Validates and encodes a single URL path segment (prevents path traversal via /, ?, #, or ..).
 */
export const encodePathSegment = (rawId) => {
  if (rawId === undefined || rawId === null) {
    throw new Error('Invalid resource identifier.');
  }
  const value = String(rawId).trim();
  if (!value || CONTROL_CHARS_RE.test(value) || value === '.' || value === '..') {
    throw new Error('Invalid resource identifier.');
  }
  return encodeURIComponent(value);
};

/**
 * Validates external URLs used in <a href> so javascript:/data:/vbscript: schemes cannot execute.
 */
export const safeHttpUrl = (rawUrl) => {
  if (typeof rawUrl !== 'string' || !rawUrl.trim()) return '';
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol === 'https:') {
      return parsed.toString();
    }
    if (
      !import.meta.env.PROD &&
      parsed.protocol === 'http:' &&
      (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1')
    ) {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
};

/**
 * Validates media URLs for <img> and <audio> tags (https, same-origin blob previews, or dev-only mock data URLs).
 */
export const safeMediaUrl = (rawUrl) => {
  if (typeof rawUrl !== 'string' || !rawUrl.trim()) return '';
  const trimmed = rawUrl.trim();
  if (trimmed.startsWith('blob:')) {
    if (typeof window !== 'undefined' && window.location?.origin) {
      return trimmed.startsWith(`blob:${window.location.origin}/`) ? trimmed : '';
    }
    return trimmed;
  }
  if (
    !import.meta.env.PROD &&
    (trimmed.startsWith('data:image/svg+xml;') ||
      trimmed.startsWith('data:image/png;') ||
      trimmed.startsWith('data:image/jpeg;') ||
      trimmed.startsWith('data:image/webp;') ||
      trimmed.startsWith('data:audio/wav;') ||
      trimmed.startsWith('data:audio/mpeg;'))
  ) {
    return trimmed;
  }
  return safeHttpUrl(trimmed);
};

/**
 * Strips raw HTML or oversized payloads from server error strings before rendering in UI toasts.
 */
export const sanitizeErrorText = (rawMessage, fallback = 'Something went wrong. Please try again.') => {
  if (typeof rawMessage !== 'string') return fallback;
  const trimmed = rawMessage.trim();
  if (!trimmed) return fallback;
  // Never surface raw Express/Nginx HTML error pages
  if (trimmed.startsWith('<!DOCTYPE') || trimmed.startsWith('<html') || /<[a-z][\s\S]*>/i.test(trimmed)) {
    return fallback;
  }
  return trimmed.length > 220 ? `${trimmed.slice(0, 217)}...` : trimmed;
};

const hasAsciiAt = (bytes, offset, text) => {
  if (bytes.length < offset + text.length) return false;
  for (let i = 0; i < text.length; i += 1) {
    if (bytes[offset + i] !== text.charCodeAt(i)) return false;
  }
  return true;
};

/**
 * Verifies file header magic bytes to catch extension-spoofed files (e.g. HTML/JS/EXE renamed to .jpg).
 */
export const verifyFileMagicBytes = async (file, expectedKind) => {
  if (!file || typeof file.slice !== 'function') {
    return 'Invalid file selected.';
  }
  if (file.size <= 0) {
    return 'Selected file is empty.';
  }

  try {
    const buffer = await file.slice(0, 16).arrayBuffer();
    const bytes = new Uint8Array(buffer);

    if (expectedKind === 'image') {
      const isJpeg = bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
      const isPng =
        bytes.length >= 8 &&
        bytes[0] === 0x89 &&
        bytes[1] === 0x50 &&
        bytes[2] === 0x4e &&
        bytes[3] === 0x47 &&
        bytes[4] === 0x0d &&
        bytes[5] === 0x0a &&
        bytes[6] === 0x1a &&
        bytes[7] === 0x0a;
      const isWebp = hasAsciiAt(bytes, 0, 'RIFF') && hasAsciiAt(bytes, 8, 'WEBP');

      if (!isJpeg && !isPng && !isWebp) {
        return 'File content does not match a valid JPG, PNG, or WEBP image.';
      }
      return null;
    }

    if (expectedKind === 'audio') {
      const isId3Mp3 = hasAsciiAt(bytes, 0, 'ID3');
      const isRawMp3 = bytes.length >= 2 && bytes[0] === 0xff && (bytes[1] & 0xe0) === 0xe0;
      const isWav = hasAsciiAt(bytes, 0, 'RIFF') && hasAsciiAt(bytes, 8, 'WAVE');
      const isM4a = hasAsciiAt(bytes, 4, 'ftyp');

      if (!isId3Mp3 && !isRawMp3 && !isWav && !isM4a) {
        return 'File content does not match a valid MP3, M4A, or WAV audio file.';
      }
      return null;
    }

    return null;
  } catch {
    return 'Unable to verify file signature.';
  }
};
