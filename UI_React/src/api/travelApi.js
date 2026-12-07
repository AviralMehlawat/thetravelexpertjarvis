const BASE = process.env.REACT_APP_API_URL || 'http://localhost:8000';

export async function sendMessage(message, threadId = 'default') {
  const res = await fetch(`${BASE}/travel/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, thread_id: threadId }),
  });
  if (!res.ok) throw new Error(`API error ${res.status}`);
  return res.json();
}

export async function healthCheck() {
  const res = await fetch(`${BASE}/healthcheck`);
  return res.json();
}
