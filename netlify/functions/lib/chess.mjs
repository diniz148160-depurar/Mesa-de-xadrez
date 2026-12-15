// Mesa Mestre — motor de regras do xadrez (sem dependências).
// Usado pelo servidor (validação) e pela tela (lances possíveis).
// Casas: índice 0..63, a1 = 0, h1 = 7, a8 = 56. Peças: brancas MAIÚSCULAS, pretas minúsculas.

export const START_FEN = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

const FILES = "abcdefgh";
export const sqName = (s) => FILES[s & 7] + ((s >> 3) + 1);
export const sqIndex = (n) => FILES.indexOf(n[0]) + (parseInt(n[1], 10) - 1) * 8;
const colorOf = (p) => (p ? (p === p.toUpperCase() ? "w" : "b") : null);
const fileOf = (s) => s & 7;
const rankOf = (s) => s >> 3;

export function fromFEN(fen) {
  const [placement, turn, castle, ep, half, full] = fen.trim().split(/\s+/);
  const board = new Array(64).fill(null);
  const rows = placement.split("/");
  for (let r = 0; r < 8; r++) {
    let f = 0;
    for (const ch of rows[r]) {
      if (/\d/.test(ch)) f += parseInt(ch, 10);
      else { board[(7 - r) * 8 + f] = ch; f++; }
    }
  }
  return {
    board,
    turn: turn || "w",
    castling: {
      K: (castle || "").includes("K"), Q: (castle || "").includes("Q"),
      k: (castle || "").includes("k"), q: (castle || "").includes("q"),
    },
    ep: ep && ep !== "-" ? sqIndex(ep) : null,
    half: parseInt(half || "0", 10),
    full: parseInt(full || "1", 10),
  };
}

export function toFEN(st, forKey = false) {
  let out = "";
  for (let r = 7; r >= 0; r--) {
    let empty = 0;
    for (let f = 0; f < 8; f++) {
      const p = st.board[r * 8 + f];
      if (!p) empty++;
      else { if (empty) { out += empty; empty = 0; } out += p; }
    }
    if (empty) out += empty;
    if (r) out += "/";
  }
  const c = st.castling;
  const cs = (c.K ? "K" : "") + (c.Q ? "Q" : "") + (c.k ? "k" : "") + (c.q ? "q" : "") || "-";
  // Para repetição, só conta en passant se houver captura legal possível.
  let ep = st.ep === null ? "-" : sqName(st.ep);
  if (forKey && st.ep !== null && !legalMoves(st).some((m) => m.flag === "ep")) ep = "-";
  const base = `${out} ${st.turn} ${cs} ${ep}`;
  return forKey ? base : `${base} ${st.half} ${st.full}`;
}

const KN = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]];
const KG = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
const ROOK_D = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const BISHOP_D = [[1, 1], [1, -1], [-1, 1], [-1, -1]];

function step(s, df, dr) {
  const f = fileOf(s) + df, r = rankOf(s) + dr;
  return f >= 0 && f < 8 && r >= 0 && r < 8 ? r * 8 + f : -1;
}

export function isAttacked(board, sq, by) {
  // Peões
  const pawn = by === "w" ? "P" : "p";
  const pr = by === "w" ? -1 : 1; // o peão atacante está uma fileira "atrás"
  for (const df of [-1, 1]) {
    const s = step(sq, df, pr);
    if (s >= 0 && board[s] === pawn) return true;
  }
  const knight = by === "w" ? "N" : "n";
  for (const [df, dr] of KN) { const s = step(sq, df, dr); if (s >= 0 && board[s] === knight) return true; }
  const king = by === "w" ? "K" : "k";
  for (const [df, dr] of KG) { const s = step(sq, df, dr); if (s >= 0 && board[s] === king) return true; }
  const rq = by === "w" ? ["R", "Q"] : ["r", "q"];
  for (const [df, dr] of ROOK_D) {
    let s = step(sq, df, dr);
    while (s >= 0) { const p = board[s]; if (p) { if (rq.includes(p)) return true; break; } s = step(s, df, dr); }
  }
  const bq = by === "w" ? ["B", "Q"] : ["b", "q"];
  for (const [df, dr] of BISHOP_D) {
    let s = step(sq, df, dr);
    while (s >= 0) { const p = board[s]; if (p) { if (bq.includes(p)) return true; break; } s = step(s, df, dr); }
  }
  return false;
}

function kingSq(board, color) {
  const k = color === "w" ? "K" : "k";
  return board.indexOf(k);
}

export function inCheck(st, color = st.turn) {
  const k = kingSq(st.board, color);
  return k >= 0 && isAttacked(st.board, k, color === "w" ? "b" : "w");
}

function pseudoMoves(st) {
  const { board, turn } = st;
  const enemy = turn === "w" ? "b" : "w";
  const moves = [];
  const add = (from, to, flag = null, promo = null) =>
    moves.push({ from, to, piece: board[from], captured: flag === "ep" ? (turn === "w" ? "p" : "P") : board[to], flag, promo });

  for (let s = 0; s < 64; s++) {
    const p = board[s];
    if (!p || colorOf(p) !== turn) continue;
    const t = p.toUpperCase();
    if (t === "P") {
      const dir = turn === "w" ? 1 : -1;
      const startRank = turn === "w" ? 1 : 6;
      const lastRank = turn === "w" ? 7 : 0;
      const one = step(s, 0, dir);
      const pushPromo = (from, to) => {
        if (rankOf(to) === lastRank) for (const pr of ["q", "r", "b", "n"]) add(from, to, null, pr);
        else add(from, to);
      };
      if (one >= 0 && !board[one]) {
        pushPromo(s, one);
        const two = step(s, 0, 2 * dir);
        if (rankOf(s) === startRank && !board[two]) add(s, two, "double");
      }
      for (const df of [-1, 1]) {
        const c = step(s, df, dir);
        if (c < 0) continue;
        if (board[c] && colorOf(board[c]) === enemy) pushPromo(s, c);
        else if (c === st.ep) add(s, c, "ep");
      }
    } else if (t === "N" || t === "K") {
      for (const [df, dr] of t === "N" ? KN : KG) {
        const d = step(s, df, dr);
        if (d >= 0 && colorOf(board[d]) !== turn) add(s, d);
      }
      if (t === "K") {
        const home = turn === "w" ? 4 : 60;
        if (s === home && !isAttacked(board, s, enemy)) {
          const kSide = turn === "w" ? st.castling.K : st.castling.k;
          const qSide = turn === "w" ? st.castling.Q : st.castling.q;
          const rook = turn === "w" ? "R" : "r";
          if (kSide && board[s + 3] === rook && !board[s + 1] && !board[s + 2] &&
              !isAttacked(board, s + 1, enemy) && !isAttacked(board, s + 2, enemy)) add(s, s + 2, "castleK");
          if (qSide && board[s - 4] === rook && !board[s - 1] && !board[s - 2] && !board[s - 3] &&
              !isAttacked(board, s - 1, enemy) && !isAttacked(board, s - 2, enemy)) add(s, s - 2, "castleQ");
        }
      }
    } else {
      const dirs = t === "R" ? ROOK_D : t === "B" ? BISHOP_D : [...ROOK_D, ...BISHOP_D];
      for (const [df, dr] of dirs) {
        let d = step(s, df, dr);
        while (d >= 0) {
          if (!board[d]) add(s, d);
          else { if (colorOf(board[d]) === enemy) add(s, d); break; }
          d = step(d, df, dr);
        }
      }
    }
  }
  return moves;
}

export function makeMove(st, m) {
  const board = st.board.slice();
  const castling = { ...st.castling };
  const turn = st.turn;
  let piece = board[m.from];
  board[m.from] = null;
  if (m.flag === "ep") board[m.to + (turn === "w" ? -8 : 8)] = null;
  if (m.promo) piece = turn === "w" ? m.promo.toUpperCase() : m.promo.toLowerCase();
  board[m.to] = piece;
  if (m.flag === "castleK") { board[m.from + 1] = board[m.from + 3]; board[m.from + 3] = null; }
  if (m.flag === "castleQ") { board[m.from - 1] = board[m.from - 4]; board[m.from - 4] = null; }
  // Direitos de roque
  if (piece === "K" || m.piece === "K") { castling.K = false; castling.Q = false; }
  if (piece === "k" || m.piece === "k") { castling.k = false; castling.q = false; }
  for (const s of [m.from, m.to]) {
    if (s === 0) castling.Q = false;
    if (s === 7) castling.K = false;
    if (s === 56) castling.q = false;
    if (s === 63) castling.k = false;
  }
  const isPawn = m.piece.toUpperCase() === "P";
  return {
    board,
    turn: turn === "w" ? "b" : "w",
    castling,
    ep: m.flag === "double" ? (m.from + m.to) / 2 : null,
    half: isPawn || m.captured ? 0 : st.half + 1,
    full: turn === "b" ? st.full + 1 : st.full,
  };
}

export function legalMoves(st) {
  return pseudoMoves(st).filter((m) => !inCheck(makeMove(st, m), st.turn));
}

function insufficientMaterial(board) {
  const pcs = [];
  board.forEach((p, s) => { if (p && p.toUpperCase() !== "K") pcs.push({ t: p.toUpperCase(), s }); });
  if (pcs.length === 0) return true;
  if (pcs.some((x) => ["P", "R", "Q"].includes(x.t))) return false;
  if (pcs.length === 1) return true; // K+B ou K+N contra K
  // Só bispos, todos na mesma cor de casa
  if (pcs.every((x) => x.t === "B")) {
    const c = (s) => (fileOf(s) + rankOf(s)) % 2;
    return pcs.every((x) => c(x.s) === c(pcs[0].s));
  }
  return false;
}

// Resultado da posição. repetitions: mapa {chaveFEN: contagem}
export function gameStatus(st, repetitions = {}) {
  const moves = legalMoves(st);
  if (moves.length === 0) {
    if (inCheck(st)) return { over: true, reason: "xeque-mate", winner: st.turn === "w" ? "b" : "w" };
    return { over: true, reason: "afogamento", winner: null };
  }
  if (insufficientMaterial(st.board)) return { over: true, reason: "material insuficiente", winner: null };
  if (st.half >= 100) return { over: true, reason: "regra dos 50 lances", winner: null };
  if ((repetitions[toFEN(st, true)] || 0) >= 3) return { over: true, reason: "repetição tripla", winner: null };
  return { over: false, check: inCheck(st) };
}

// Notação algébrica (SAN) em inglês padrão, ex.: Nf3, exd5, O-O, e8=Q+
export function toSAN(st, m) {
  let san;
  if (m.flag === "castleK") san = "O-O";
  else if (m.flag === "castleQ") san = "O-O-O";
  else {
    const t = m.piece.toUpperCase();
    const capture = !!m.captured;
    if (t === "P") {
      san = (capture ? FILES[fileOf(m.from)] + "x" : "") + sqName(m.to);
      if (m.promo) san += "=" + m.promo.toUpperCase();
    } else {
      const others = legalMoves(st).filter((o) => o.to === m.to && o.piece === m.piece && o.from !== m.from);
      let dis = "";
      if (others.length) {
        const sameFile = others.some((o) => fileOf(o.from) === fileOf(m.from));
        const sameRank = others.some((o) => rankOf(o.from) === rankOf(m.from));
        if (!sameFile) dis = FILES[fileOf(m.from)];
        else if (!sameRank) dis = String(rankOf(m.from) + 1);
        else dis = sqName(m.from);
      }
      san = t + dis + (capture ? "x" : "") + sqName(m.to);
    }
  }
  const next = makeMove(st, m);
  if (inCheck(next)) san += legalMoves(next).length === 0 ? "#" : "+";
  return san;
}

// Encontra o lance legal a partir de "e2","e4", promoção opcional ("q","r","b","n")
export function findMove(st, from, to, promo) {
  const f = typeof from === "number" ? from : sqIndex(from);
  const t = typeof to === "number" ? to : sqIndex(to);
  const cands = legalMoves(st).filter((m) => m.from === f && m.to === t);
  if (!cands.length) return null;
  if (cands.length === 1) return cands[0];
  return cands.find((m) => m.promo === (promo || "q").toLowerCase()) || null;
}

export function perft(st, depth) {
  if (depth === 0) return 1;
  let n = 0;
  for (const m of legalMoves(st)) n += perft(makeMove(st, m), depth - 1);
  return n;
}
