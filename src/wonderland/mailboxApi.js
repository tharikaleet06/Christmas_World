// Real Spring Boot + MySQL Mailbox API client.
// Never fakes submissions or simulates delivery if the backend is offline!

export async function fetchMailboxInfo() {
  const res = await fetch('/api/mailbox/info', {
    signal: AbortSignal.timeout(4000),
  });
  if (!res.ok) {
    throw new Error(`Mailbox server returned HTTP ${res.status}`);
  }
  return res.json();
}

export async function submitFriendLetter(payload) {
  const res = await fetch('/api/mailbox/letters', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(6000),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Unable to deliver letter (HTTP ${res.status}).`);
  }
  return data;
}

function makeAuthHeader(username, password) {
  const bytes = new TextEncoder().encode(`${username}:${password}`);
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return `Basic ${btoa(bin)}`;
}

export async function fetchPrivateLetters(username, password) {
  const res = await fetch('/api/mailbox/private/letters', {
    headers: { Authorization: makeAuthHeader(username, password) },
    signal: AbortSignal.timeout(6000),
  });
  if (res.status === 401 || res.status === 403) {
    throw new Error('Invalid owner credentials. Access to the private mailbox was denied.');
  }
  if (!res.ok) {
    throw new Error(`Unable to load mailbox (HTTP ${res.status}).`);
  }
  return res.json();
}

export async function toggleLetterFavorite(id, username, password) {
  const res = await fetch(`/api/mailbox/private/letters/${encodeURIComponent(id)}/favorite`, {
    method: 'PATCH',
    headers: { Authorization: makeAuthHeader(username, password) },
    signal: AbortSignal.timeout(5000),
  });
  if (!res.ok) {
    throw new Error(`Could not update favourite status (HTTP ${res.status}).`);
  }
  return res.json();
}

export async function deletePrivateLetter(id, username, password) {
  const res = await fetch(`/api/mailbox/private/letters/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: { Authorization: makeAuthHeader(username, password) },
    signal: AbortSignal.timeout(5000),
  });
  if (!res.ok) {
    throw new Error(`Could not delete letter (HTTP ${res.status}).`);
  }
  return true;
}
