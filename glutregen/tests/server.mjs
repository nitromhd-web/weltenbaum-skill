// Startet die gebaute Seite, wartet auf eine echte Antwort und räumt sicher auf.
import { preview } from 'vite';
export async function server() {
  const s = await preview({ root: new URL('..', import.meta.url).pathname, logLevel: 'error', preview: { port: 4190 + Math.floor(Math.random() * 800), strictPort: false } });
  const url = s.resolvedUrls.local[0], r = await fetch(url); if (!r.ok) throw new Error('Server antwortet mit ' + r.status);
  return { url, ende: () => new Promise((f) => { s.httpServer.closeAllConnections?.(); s.httpServer.close(() => f()); }) };
}
