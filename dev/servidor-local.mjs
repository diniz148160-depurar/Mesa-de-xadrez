// Servidor local SÓ PARA TESTE: simula o Netlify (arquivos + /api/xadrez) com armazenamento em memória.
import http from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { handle } from "../netlify/functions/lib/xadrez-core.mjs";

const raiz = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const dados = new Map(); let n = 0;
const store = {
  async getWithMetadata(k) { const e = dados.get(k); return e ? { data: JSON.parse(e.v), etag: e.etag } : null; },
  async setJSON(k, v, o = {}) {
    const e = dados.get(k);
    if (o.onlyIfNew && e) return { modified: false };
    if (o.onlyIfMatch && (!e || e.etag !== o.onlyIfMatch)) return { modified: false };
    const etag = `"${++n}"`; dados.set(k, { v: JSON.stringify(v), etag }); return { modified: true, etag };
  },
};
const tipos = { ".html": "text/html; charset=utf-8", ".mjs": "text/javascript", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml" };
http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://x");
  if (url.pathname.startsWith("/api/xadrez")) {
    const chunks = []; for await (const c of req) chunks.push(c);
    const r = await handle(new Request("http://x" + req.url, { method: req.method, headers: req.headers, body: req.method === "POST" ? Buffer.concat(chunks) : undefined }), store);
    res.writeHead(r.status, Object.fromEntries(r.headers)); res.end(await r.text()); return;
  }
  let p = url.pathname; if (p.endsWith("/")) p += "index.html";
  try { const b = await readFile(path.join(raiz, p)); res.writeHead(200, { "content-type": tipos[path.extname(p)] || "application/octet-stream" }); res.end(b); }
  catch { res.writeHead(404); res.end("404"); }
}).listen(process.env.PORT || 8888, () => console.log("ok http://localhost:" + (process.env.PORT || 8888)));
