// Mesa Mestre — regras do servidor do xadrez online.
// Independente de onde os dados ficam: recebe um "store" com
// getWithMetadata(key, opts) e set(key, value, opts) (interface do Netlify Blobs).
import { START_FEN, fromFEN, toFEN, findMove, makeMove, toSAN, gameStatus, sqName } from "./chess.mjs";

const MAX_TENTATIVAS = 5;

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });
const erro = (msg, status = 400) => json({ erro: msg }, status);

function novoId(n = 8) {
  const abc = "abcdefghjkmnpqrstuvwxyz23456789";
  const b = crypto.getRandomValues(new Uint8Array(n));
  return Array.from(b, (x) => abc[x % abc.length]).join("");
}
function novoToken() {
  const b = crypto.getRandomValues(new Uint8Array(24));
  return Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
}
async function hash(t) {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(String(t)));
  return Array.from(new Uint8Array(d), (x) => x.toString(16).padStart(2, "0")).join("");
}
function limpaNome(n) {
  const s = String(n || "").replace(/[<>]/g, "").replace(/\s+/g, " ").trim().slice(0, 20);
  return s || null;
}

// ---- Relógio ----
// O relógio só começa depois que cada lado fez o 1º lance (como nos sites grandes).
function aplicaRelogio(g, agora) {
  if (g.status !== "jogando" || !g.tempoMs || !g.relogio.desde) return;
  const lado = fromFEN(g.fen).turn;
  const restante = g.relogio[lado] - (agora - g.relogio.desde);
  if (restante <= 0) {
    g.relogio[lado] = 0;
    g.relogio.desde = null;
    const outro = lado === "w" ? "b" : "w";
    // Se o adversário só tem o rei, o tempo esgotado vira empate.
    const pecasOutro = fromFEN(g.fen).board.filter((p) => p && (outro === "w" ? p === p.toUpperCase() : p === p.toLowerCase()));
    if (pecasOutro.length === 1) encerra(g, null, "tempo esgotado sem material para vencer");
    else encerra(g, outro, "tempo esgotado");
  }
}
function encerra(g, vencedor, motivo) {
  g.status = "encerrada";
  g.resultado = { vencedor, motivo };
  g.ofertaEmpate = null;
  if (g.relogio) g.relogio.desde = null;
}

// O que cada jogador pode ver (sem tokens)
function publico(g, minhaCor, agora) {
  const st = fromFEN(g.fen);
  let relogio = null;
  if (g.tempoMs) {
    relogio = { w: g.relogio.w, b: g.relogio.b, ativo: g.relogio.desde ? st.turn : null };
    if (g.relogio.desde) relogio[st.turn] = Math.max(0, relogio[st.turn] - (agora - g.relogio.desde));
  }
  const ult = g.lances[g.lances.length - 1];
  return {
    id: g.id, v: g.v, status: g.status, fen: g.fen, vez: st.turn,
    jogadores: { w: g.jogadores.w ? { nome: g.jogadores.w.nome } : null, b: g.jogadores.b ? { nome: g.jogadores.b.nome } : null },
    minhaCor, lances: g.lances.map((l) => l.san), ultimo: ult ? { de: ult.de, para: ult.para } : null,
    xeque: g.status === "jogando" ? gameStatus(st).check || false : false,
    tempoMin: g.tempoMs ? g.tempoMs / 60000 : 0, incSeg: g.incMs / 1000,
    relogio, resultado: g.resultado, ofertaEmpate: g.ofertaEmpate,
    revanche: g.revanche, proximaId: g.proximaId, agora,
  };
}

async function corDoToken(g, token) {
  if (!token) return null;
  const h = await hash(token);
  if (g.jogadores.w && g.jogadores.w.tokenHash === h) return "w";
  if (g.jogadores.b && g.jogadores.b.tokenHash === h) return "b";
  return null;
}

function novaPartida({ id, nome, cor, tempoMin, incSeg, tokenHash, agora }) {
  const tempoMs = Math.round(Number(tempoMin) || 0) * 60000;
  const g = {
    id, v: 1, criadaEm: agora, atualizadaEm: agora,
    status: "aguardando", fen: START_FEN, lances: [], repeticoes: {},
    jogadores: { w: null, b: null },
    tempoMs, incMs: tempoMs ? Math.round(Number(incSeg) || 0) * 1000 : 0,
    relogio: tempoMs ? { w: tempoMs, b: tempoMs, desde: null } : null,
    resultado: null, ofertaEmpate: null, revanche: { w: false, b: false }, proximaId: null,
  };
  g.repeticoes[toFEN(fromFEN(START_FEN), true)] = 1;
  g.jogadores[cor] = { nome, tokenHash };
  return g;
}

// Lê, altera e grava com controle de concorrência (etag). Repete se houve conflito.
async function altera(store, id, fn) {
  for (let i = 0; i < MAX_TENTATIVAS; i++) {
    const ent = await store.getWithMetadata(`partida/${id}`, { type: "json", consistency: "strong" });
    if (!ent) return { naoExiste: true };
    const g = ent.data;
    const res = await fn(g);
    if (res && res.semGravar) return res;
    g.v += 1;
    g.atualizadaEm = Date.now();
    const { modified } = await store.setJSON(`partida/${id}`, g, { onlyIfMatch: ent.etag });
    if (modified) return { g, ...(res || {}) };
  }
  return { conflito: true };
}

export async function handle(req, store) {
  const url = new URL(req.url);
  const partes = url.pathname.replace(/^\/api\/xadrez\/?/, "").split("/").filter(Boolean);
  const token = req.headers.get("x-token") || null;
  const agora = Date.now();
  let corpo = {};
  if (req.method === "POST") { try { corpo = await req.json(); } catch { corpo = {}; } }

  // POST /api/xadrez/criar
  if (req.method === "POST" && partes[0] === "criar") {
    const nome = limpaNome(corpo.nome);
    if (!nome) return erro("Informe seu nome.");
    let cor = corpo.cor === "w" || corpo.cor === "b" ? corpo.cor : (crypto.getRandomValues(new Uint8Array(1))[0] % 2 ? "w" : "b");
    const tempoMin = [0, 1, 3, 5, 10, 15, 30].includes(Number(corpo.tempoMin)) ? Number(corpo.tempoMin) : 10;
    const incSeg = [0, 2, 3, 5, 10].includes(Number(corpo.incSeg)) ? Number(corpo.incSeg) : 0;
    const tk = novoToken();
    for (let i = 0; i < 5; i++) {
      const id = novoId();
      const g = novaPartida({ id, nome, cor, tempoMin, incSeg, tokenHash: await hash(tk), agora });
      const { modified } = await store.setJSON(`partida/${id}`, g, { onlyIfNew: true });
      if (modified) return json({ id, token: tk, cor, partida: publico(g, cor, agora) });
    }
    return erro("Não foi possível criar a partida. Tente de novo.", 500);
  }

  const id = partes[0];
  if (!id || !/^[a-z0-9]{6,12}$/.test(id)) return erro("Partida não encontrada.", 404);
  const acao = partes[1] || null;

  // GET /api/xadrez/:id  → estado
  if (req.method === "GET" && !acao) {
    const r = await altera(store, id, async (g) => {
      const antes = g.status;
      aplicaRelogio(g, agora);
      if (g.status === antes) return { semGravar: true, g };
    });
    if (r.naoExiste) return erro("Partida não encontrada.", 404);
    if (r.conflito) return erro("Tente de novo.", 409);
    return json(publico(r.g, await corDoToken(r.g, token), agora));
  }

  if (req.method !== "POST") return erro("Ação inválida.", 405);

  // POST /api/xadrez/:id/entrar
  if (acao === "entrar") {
    const nome = limpaNome(corpo.nome);
    if (!nome) return erro("Informe seu nome.");
    const tk = novoToken();
    const h = await hash(tk);
    const r = await altera(store, id, async (g) => {
      const ja = await corDoToken(g, token);
      if (ja) return { semGravar: true, g, cor: ja, tokenAtual: true };
      if (g.status !== "aguardando") return { semGravar: true, erro: "Essa partida já tem dois jogadores." };
      const cor = g.jogadores.w ? "b" : "w";
      g.jogadores[cor] = { nome, tokenHash: h };
      g.status = "jogando";
      return { cor };
    });
    if (r.naoExiste) return erro("Partida não encontrada.", 404);
    if (r.conflito) return erro("Tente de novo.", 409);
    if (r.erro) return erro(r.erro, 409);
    return json({ token: r.tokenAtual ? token : tk, cor: r.cor, partida: publico(r.g, r.cor, agora) });
  }

  const r = await altera(store, id, async (g) => {
    const cor = await corDoToken(g, token);
    if (!cor) return { semGravar: true, erro: "Você não é jogador desta partida.", status: 403 };
    const statusAntes = g.status;
    aplicaRelogio(g, agora);
    // Se o tempo acabou agora, grava o fim mesmo que a ação seja recusada.
    const nega = (msg, status) => ({ semGravar: g.status === statusAntes, erro: msg, status });
    const outro = cor === "w" ? "b" : "w";

    if (acao === "lance") {
      if (g.status !== "jogando") return nega("A partida não está em andamento.");
      const st = fromFEN(g.fen);
      if (st.turn !== cor) return nega("Não é a sua vez.");
      const m = findMove(st, String(corpo.de || ""), String(corpo.para || ""), corpo.promo);
      if (!m) return nega("Lance inválido.");
      const san = toSAN(st, m);
      const nova = makeMove(st, m);
      g.fen = toFEN(nova);
      const chave = toFEN(nova, true);
      g.repeticoes[chave] = (g.repeticoes[chave] || 0) + 1;
      g.lances.push({ san, de: sqName(m.from), para: sqName(m.to), promo: m.promo || null });
      if (g.ofertaEmpate === outro) g.ofertaEmpate = null; // jogar = recusar a oferta
      if (g.tempoMs) {
        if (g.relogio.desde) g.relogio[cor] = Math.max(0, g.relogio[cor] - (agora - g.relogio.desde)) + g.incMs;
        g.relogio.desde = g.lances.length >= 2 ? agora : null;
      }
      const fim = gameStatus(nova, g.repeticoes);
      if (fim.over) encerra(g, fim.winner, fim.reason);
      return {};
    }
    if (acao === "desistir") {
      if (g.status !== "jogando") return nega("A partida não está em andamento.");
      encerra(g, outro, `${g.jogadores[cor].nome} desistiu`);
      return {};
    }
    if (acao === "empate") {
      if (g.status !== "jogando") return nega("A partida não está em andamento.");
      if (corpo.acao === "oferecer") { if (g.ofertaEmpate === outro) encerra(g, null, "empate combinado"); else g.ofertaEmpate = cor; }
      else if (corpo.acao === "aceitar" && g.ofertaEmpate === outro) encerra(g, null, "empate combinado");
      else if (corpo.acao === "recusar" && g.ofertaEmpate === outro) g.ofertaEmpate = null;
      else return nega("Ação de empate inválida.");
      return {};
    }
    if (acao === "cancelar") {
      if (g.status !== "aguardando") return nega("Só dá para cancelar antes do amigo entrar.");
      encerra(g, null, "partida cancelada");
      return {};
    }
    if (acao === "revanche") {
      if (g.status !== "encerrada" || !g.jogadores.w || !g.jogadores.b) return nega("Revanche só depois do fim da partida.");
      if (g.proximaId) return { semGravar: true, g };
      g.revanche[cor] = true;
      if (g.revanche.w && g.revanche.b) {
        // Cores invertidas; os mesmos tokens continuam valendo.
        const nid = novoId();
        const nova = novaPartida({ id: nid, nome: g.jogadores.b.nome, cor: "w", tempoMin: g.tempoMs / 60000, incSeg: g.incMs / 1000, tokenHash: g.jogadores.b.tokenHash, agora });
        nova.jogadores.b = { ...g.jogadores.w };
        nova.status = "jogando";
        const { modified } = await store.setJSON(`partida/${nid}`, nova, { onlyIfNew: true });
        if (!modified) return nega("Tente de novo.");
        g.proximaId = nid;
      }
      return {};
    }
    return nega("Ação inválida.", 404);
  });
  if (r.naoExiste) return erro("Partida não encontrada.", 404);
  if (r.conflito) return erro("Muitos lances ao mesmo tempo. Tente de novo.", 409);
  if (r.erro) return erro(r.erro, r.status || 400);
  const cor = await corDoToken(r.g, token);
  return json(publico(r.g, cor, agora));
}
