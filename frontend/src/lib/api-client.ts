// Im Dev ist VITE_API_BASE_URL leer → Vite-Proxy leitet /api weiter.
// In Staging/Prod enthält sie die absolute Backend-URL (siehe .env.*).
const BASE = (import.meta.env.VITE_API_BASE_URL ?? "") + "/api";

// Timeout, damit ein hängender Request (z.B. Render-Coldstart) abbricht statt ewig zu laden —
// der Retry im Provider greift nur bei abgelehnten Promises.
const TIMEOUT_MS = 20_000;

export async function getJson<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE}${path}`, { signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!res.ok) throw new Error(`GET ${path} fehlgeschlagen: ${res.status}`);
  return res.json();
}

export async function sendJson<T>(method: "POST" | "PUT", path: string, body: unknown): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`${method} ${path} fehlgeschlagen: ${res.status}`);
  return res.json();
}
