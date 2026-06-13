// Im Dev leitet der Vite-Proxy "/api" an das Spring-Boot-Backend (Port 8081) weiter.
const BASE = "/api";

export async function getJson<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE}${path}`);
  if (!res.ok) throw new Error(`GET ${path} fehlgeschlagen: ${res.status}`);
  return res.json();
}

export async function sendJson<T>(method: "POST" | "PUT", path: string, body: unknown): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`${method} ${path} fehlgeschlagen: ${res.status}`);
  return res.json();
}
