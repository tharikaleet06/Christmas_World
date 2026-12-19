// UTF-8 safe Base64URL encoder/decoder for zero-backend shareable links
// Supports emojis, accents, and special characters cleanly in URL hashes.

export function encodePayload(data) {
  const json = JSON.stringify(data);
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function decodePayload(encoded) {
  try {
    let base64 = encoded.replace(/-/g, '+').replace(/_/g, '/');
    while (base64.length % 4) {
      base64 += '=';
    }
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const json = new TextDecoder().decode(bytes);
    return JSON.parse(json);
  } catch {
    return null;
  }
}

export function buildShareUrl(hashKey, payload) {
  const base = `${window.location.origin}${window.location.pathname}`;
  const encoded = typeof payload === 'string' ? encodeURIComponent(payload) : encodePayload(payload);
  return `${base}#${hashKey}=${encoded}`;
}

export function parseIncomingShare() {
  const rawHash = window.location.hash || '';
  const cleaned = rawHash.startsWith('#') ? rawHash.slice(1) : rawHash;
  if (!cleaned) return null;

  const eqIdx = cleaned.indexOf('=');
  if (eqIdx === -1) return null;

  const key = cleaned.slice(0, eqIdx);
  const value = cleaned.slice(eqIdx + 1);
  if (!value) return null;

  if (key === 'to') {
    try {
      return { type: 'invite', recipient: decodeURIComponent(value) };
    } catch {
      return null;
    }
  }

  if (key === 'reply') {
    const data = decodePayload(value);
    if (data && data.from && data.message) {
      return { type: 'reply', data };
    }
  }

  if (key === 'gift') {
    const data = decodePayload(value);
    if (data && data.message) {
      return { type: 'gift', data };
    }
  }

  if (key === 'invite') {
    const data = decodePayload(value);
    if (data && data.to) {
      return { type: 'invite', recipient: data.to, note: data.note || '' };
    }
  }

  return null;
}

export async function copyText(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);
    return true;
  } catch {
    return false;
  }
}
