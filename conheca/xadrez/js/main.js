/* =====================================================================
   MESA MESTRE · XADREZ — MOTOR DE ROLAGEM CINEMATOGRÁFICA (sem dependências)
   - Cada .scene tem altura extra; dentro dela um .sticky prende a tela.
   - O progresso p (0→1) de cada cena é calculado a cada quadro e
     entregue à função da cena, que posiciona tudo.
   - Revelações (.split, [data-reveal]) usam IntersectionObserver.
   - Com "reduzir movimento" ligado, tudo aparece no estado final.
   ===================================================================== */
{
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const seg = (p, a, b) => clamp((p - a) / (b - a));           // trecho do progresso → 0..1
const eOut = (t) => 1 - Math.pow(1 - t, 3);
const eInOut = (t) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const eBack = (t) => { const c = 1.70158, c3 = c + 1; return 1 + c3 * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const mq = matchMedia("(prefers-reduced-motion: reduce)");
let RM = mq.matches;
const fine = matchMedia("(hover:hover) and (pointer:fine)").matches;
const small = innerWidth < 700;
let vw = innerWidth, vh = innerHeight;
if (RM) document.documentElement.classList.add("rm");

/* ---------- 1. Injeta os assets desenhados em código ---------- */
$("#navLogo").innerHTML = MM.logo(34);
$("#footLogo").innerHTML = MM.logo(30);
$("#yr").textContent = new Date().getFullYear();
$("#ctaIc1").innerHTML = MM.icon("arrow", 20, 2.2);
$("#ctaIc2").innerHTML = MM.icon("arrow", 22, 2.2);
document.body.insertAdjacentHTML("afterbegin", MM.pieceSheet());
$("#ldStack").innerHTML = [["b", "N"], ["w", "Q"], ["w", "K"]].map(([c, t]) => `<div style="display:grid;place-items:center">${MM.piece(c, t, 'width="74" height="111"')}</div>`).join("");
$("#okIc").innerHTML = `<span style="color:var(--mint)">${MM.icon("shield", 40, 1.8)}</span>`;
$("#bubLogo").innerHTML = MM.logoMark(44);
$("#feltTex").style.backgroundImage = `url("data:image/svg+xml,${encodeURIComponent(MM.feltTexture())}")`;
[["#f1", "w", "N"], ["#f2", "b", "B"], ["#f3", "b", "R"], ["#f4", "w", "P"]].forEach(([s, c, t]) => ($(s).innerHTML = MM.piece(c, t)));

// Faixa em movimento
const mqWords = ["Xadrez 3D", "Convite por link", "Relógio de torneio", "Sem cadastro", "Grátis", "Revanche"];
const mqPcs = [["w", "N"], ["b", "K"], ["w", "Q"], ["b", "B"]];
const mqHTML = (n) => Array.from({ length: n }, () => mqWords.map((w, i) => `<span class="it">${w}<span class="s" style="width:.6em;height:.9em">${MM.piece(mqPcs[i % 4][0], mqPcs[i % 4][1], 'style="width:100%;height:100%"')}</span></span>`).join("")).join("");
$("#mq1").innerHTML = mqHTML(3); $("#mq2").innerHTML = mqHTML(3);

// Recursos
const feats = [
  ["link", "Convite por link", "Mande pelo WhatsApp. O adversário toca e cai direto na mesa, sem cadastro."],
  ["knight", "Tabuleiro 3D", "Madeira em perspectiva e peças Staunton em marfim e ébano. Quer concentração total? Troque para o modo plano."],
  ["shield", "Sem trapaça", "O servidor confere cada lance: só passam jogadas válidas."],
  ["crown", "Regras oficiais", "Roque, en passant, promoção, afogamento, repetição e regra dos 50 lances."],
  ["timer", "Relógio e revanche", "De 3 a 30 minutos, bônus por lance e revanche com as cores trocadas."],
  ["phone", "Feito para o celular", "Toque na peça, toque na casa. Sem baixar nada, direto no navegador."],
];
$("#feats").innerHTML = feats.map(([ic, t, d], i) => `<article class="feat" data-reveal style="--d:${(i % 3) * 120}ms"><div class="ico">${MM.icon(ic, 30, 1.6)}</div><h3>${t}</h3><p>${d}</p></article>`).join("");

// Cartões empilhados
const quem = [
  ["O rival de sempre", "Aquela revanche que nunca acaba, agora a qualquer hora do dia.", MM.piece("b", "K", 'width="300" height="450"')],
  ["Quem está aprendendo", "As casas possíveis acendem em dourado a cada toque. Ninguém faz lance errado.", MM.piece("w", "N", 'width="300" height="450"')],
  ["Amigos à distância", "Cada um no seu celular, cada um na sua cidade, na mesma partida.", MM.piece("w", "Q", 'width="300" height="450"')],
  ["A turma do poker", "Mesma Mesa Mestre, mesmo jeito de convidar: hoje é poker, amanhã é xadrez.", MM.chip("gold", 300)],
];
$("#stackWrap").innerHTML = quem.map(([t, d, art]) => `<article class="scard"><div><h3>${t}</h3><p>${d}</p></div><div class="art" aria-hidden="true">${art}</div></article>`).join("");

// Dúvidas
const faq = [
  ["Precisa pagar?", "Não. O xadrez da Mesa Mestre é gratuito."],
  ["Precisa de cadastro?", "Não. Você só digita o nome que vai aparecer na mesa."],
  ["Como chamo meu adversário?", "Crie a partida e toque em \"Convidar pelo WhatsApp\". Ele toca no link, digita o nome e entra direto na mesa."],
  ["Posso testar sozinho no mesmo celular?", "Não. O link reconhece o seu aparelho, e você continua sendo você na partida. Abra o convite em outro celular."],
  ["Preciso baixar algum aplicativo?", "Não. Funciona no navegador do celular ou do computador."],
  ["E se a internet cair no meio da partida?", "A partida fica salva no servidor. Abra o mesmo link de novo no mesmo aparelho para voltar. O relógio continua correndo."],
  ["Dá para jogar sem o 3D?", "Sim. Troque a qualquer momento no botão 3D / Plano, em cima do tabuleiro."],
];
$("#faq").innerHTML = faq.map(([q, a]) => `<details><summary>${q}<span class="pl">${MM.icon("plus", 18, 2.2)}</span></summary><div class="ans"><div><p>${a}</p></div></div></details>`).join("");

// Órbita de peças na chamada final
$("#orbit").innerHTML = [["w", "K"], ["b", "Q"], ["w", "N"], ["b", "R"], ["w", "B"], ["b", "N"]].map(([c, t], i) => `<div style="--k:${i}">${MM.piece(c, t, `width="${small ? 40 : 56}" height="${small ? 60 : 84}"`)}</div>`).join("");

/* ---------- 2. Texto dividido em palavras (revelação) ---------- */
function splitWords(el) {
  let i = 0;
  const walk = (node) => {
    for (const ch of [...node.childNodes]) {
      if (ch.nodeType === 3) {
        const frag = document.createDocumentFragment();
        ch.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
          const w = document.createElement("span"); w.className = "w";
          const inner = document.createElement("span"); inner.textContent = part; inner.style.setProperty("--i", i++);
          w.appendChild(inner); frag.appendChild(w);
        });
        ch.replaceWith(frag);
      } else if (ch.nodeType === 1 && ch.tagName !== "BR") walk(ch);
    }
  };
  walk(el);
}
$$(".split").forEach(splitWords);

const io = new IntersectionObserver((ents) => ents.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.18, rootMargin: "0px 0px -8% 0px" });
const watchReveals = () => $$(".split:not(#heroTitle),[data-reveal]").forEach((el) => io.observe(el));

/* ---------- 3. Carregamento ---------- */
const loader = $("#loader");
function startIntro() {
  $("#heroTitle").classList.add("in");
  $$("#hero [data-reveal]").forEach((el) => el.classList.add("in"));
  watchReveals();
  introStart = performance.now();
}
let introStart = 0;
if (RM) { loader.remove(); startIntro(); }
else {
  const t0 = performance.now(), dur = 1300;
  const tickL = (t) => {
    const k = clamp((t - t0) / dur);
    $("#ldNum").textContent = Math.round(eInOut(k) * 100);
    if (k < 1) requestAnimationFrame(tickL);
    else { loader.classList.add("out"); setTimeout(() => loader.remove(), 1200); startIntro(); }
  };
  requestAnimationFrame(tickL);
}

/* ---------- 4. Cursor, botões magnéticos, navegação ---------- */
const pointer = { x: vw / 2, y: vh / 2, nx: 0, ny: 0 };
addEventListener("pointermove", (e) => { pointer.x = e.clientX; pointer.y = e.clientY; pointer.nx = e.clientX / vw - 0.5; pointer.ny = e.clientY / vh - 0.5; }, { passive: true });
const cur = $("#cur"), ring = $("#curRing");
const ringPos = { x: vw / 2, y: vh / 2 };
if (fine) {
  document.addEventListener("pointerover", (e) => ring.classList.toggle("big", !!e.target.closest("a,button,summary,.feat")));
  $$("[data-magnet]").forEach((b) => {
    b.addEventListener("pointermove", (e) => {
      if (RM) return;
      const r = b.getBoundingClientRect();
      b.style.setProperty("--mx", (e.clientX - r.left - r.width / 2) * 0.28 + "px");
      b.style.setProperty("--my", (e.clientY - r.top - r.height / 2) * 0.35 + "px");
    });
    b.addEventListener("pointerleave", () => { b.style.setProperty("--mx", "0px"); b.style.setProperty("--my", "0px"); });
  });
  // Cartões de recursos: inclinação + brilho seguindo o mouse
  $$(".feat").forEach((c) => {
    c.addEventListener("pointermove", (e) => {
      const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      c.style.setProperty("--px", x * 100 + "%"); c.style.setProperty("--py", y * 100 + "%");
      if (!RM) { c.style.setProperty("--ry", (x - 0.5) * 12 + "deg"); c.style.setProperty("--rx", (0.5 - y) * 10 + "deg"); }
    });
    c.addEventListener("pointerleave", () => { c.style.setProperty("--rx", "0deg"); c.style.setProperty("--ry", "0deg"); });
  });
}
const nav = $("#nav"), bar = $("#bar");
let lastY = scrollY;

/* ---------- 5. Partículas de poeira dourada (fundo global) ---------- */
const dust = $("#dust"), dctx = dust.getContext("2d");
let DPR = Math.min(2, devicePixelRatio || 1);
const motes = Array.from({ length: small ? 40 : 90 }, () => ({ x: Math.random(), y: Math.random(), r: Math.random() * 1.6 + 0.4, s: Math.random() * 0.25 + 0.05, a: Math.random() * 0.5 + 0.15, ph: Math.random() * 6.28 }));
function sizeCanvas(c) { const r = c.getBoundingClientRect(); c.width = Math.max(1, r.width * DPR); c.height = Math.max(1, r.height * DPR); }

/* ---------- 6. Cena: HERO (peças flutuando) ---------- */
const hero = $("#hero"), heroIn = $("#heroIn"), armyEl = $("#army");
const armyPcs = [["b", "N"], ["w", "B"], ["w", "K"], ["b", "Q"], ["w", "N"]];
const PW = small ? 74 : 124;
armyEl.style.setProperty("--pw", PW + "px");
armyEl.innerHTML = armyPcs.map(([c, t]) => `<div class="pc3">${MM.piece(c, t)}</div>`).join("");
const armyDivs = $$(".pc3", armyEl);
const floats = $$("#hero .float"), cue = $(".scroll-cue");

// imagens soltas das peças (para os canvases): defs + símbolo + uso
const sheet = MM.pieceSheet();
const sheetDefs = sheet.match(/<defs>[\s\S]*?<\/defs>/)[0];
const pieceImgs = {};
for (const c of "wb") for (const t of "KQRBNP") {
  const sym = sheet.match(new RegExp(`<symbol id="pc-${c}${t}"[\\s\\S]*?<\\/symbol>`))[0];
  const img = new Image();
  img.src = "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 150" width="100" height="150">${sheetDefs}${sym}<use href="#pc-${c}${t}"/></svg>`);
  pieceImgs[c + t] = img;
}
const pieceKeys = Object.keys(pieceImgs);
// fichas para a explosão do botão final
const chipImgs = {};
Object.keys(MM.chipColors).forEach((k) => { const img = new Image(); img.src = "data:image/svg+xml," + encodeURIComponent(MM.chip(k, 120).replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"')); chipImgs[k] = img; });
const kinds = Object.keys(MM.chipColors);

const rain = $("#rain"), rctx = rain.getContext("2d");
const drops = Array.from({ length: small ? 12 : 22 }, () => newDrop(true));
function newDrop(any) { const z = Math.random(); return { x: Math.random(), y: any ? Math.random() : -0.15, z, k: pieceKeys[(Math.random() * pieceKeys.length) | 0], rot: (Math.random() - 0.5) * 1.2, vr: (Math.random() - 0.5) * 0.03, v: 0.001 + z * 0.0024 }; }

function heroScene(p) {
  const it = RM ? 1 : eOut(clamp((performance.now() - introStart) / 1400));
  const rise = eOut(seg(p, 0, 0.38)), blast = eInOut(seg(p, 0.5, 1));
  cue.style.opacity = 1 - seg(p, 0, 0.06);
  heroIn.style.transform = `translateY(${-rise * vh * 0.32}px) scale(${1 - rise * 0.12})`;
  heroIn.style.opacity = 1 - seg(p, 0.04, 0.3);
  heroIn.style.filter = `blur(${seg(p, 0.06, 0.32) * 12}px)`;
  const now = performance.now();
  const baseY = lerp(vh * (small ? 0.62 : vh < 760 ? 0.86 : 0.72), vh * 0.18, rise) + (1 - it) * vh * 0.3;
  armyDivs.forEach((d, i) => {
    const k = i - 2;
    const bob = RM ? 0 : Math.sin(now / 520 + i * 1.3) * 10 * (1 - blast);   // as peças "respiram"
    const x = k * (PW * 0.72 + rise * PW * 0.55) + blast * k * vw * 0.2;
    const y = baseY + Math.abs(k) * (12 - rise * 30) + bob - blast * (vh * 0.18 + Math.abs(k) * 50) - (k === 0 ? blast * vh * 0.12 : 0);
    const rot = k * (4 - rise * 2) + blast * k * 32 + pointer.nx * 5;
    const sc = (k === 0 ? 1.18 : 1) * (1 + rise * 0.3 + blast * (small ? 0.6 : 1));
    d.style.transform = `translate(${x}px, ${y}px) rotate(${rot}deg) rotateY(${pointer.nx * 18 + blast * k * 30}deg) scale(${sc})`;
    d.style.opacity = 1 - seg(p, 0.86, 1);
  });
  floats.forEach((f) => {
    const dp = +f.dataset.depth;
    f.style.transform = `translate(${pointer.nx * dp * 30}px, ${pointer.ny * dp * 30 - p * dp * 220}px) rotate(${p * dp * 90 + Math.sin(now / 900 + dp) * 8}deg)`;
  });
}
function drawRain(p, vel) {
  const w = rain.width, h = rain.height;
  rctx.clearRect(0, 0, w, h);
  const boost = 1 + p * 3 + Math.min(4, Math.abs(vel) * 0.04);
  for (const d of drops) {
    d.y += d.v * boost; d.rot += d.vr;
    if (d.y > 1.15) Object.assign(d, newDrop(false));
    const size = (22 + d.z * 44) * DPR * (small ? 0.75 : 1);
    const img = pieceImgs[d.k]; if (!img.complete) continue;
    rctx.save();
    rctx.globalAlpha = 0.18 + d.z * 0.5;
    rctx.translate(d.x * w, d.y * h); rctx.rotate(d.rot);
    if (d.z < 0.35) rctx.filter = "blur(2px)";
    rctx.drawImage(img, -size / 2, -size * 0.75, size, size * 1.5);
    rctx.restore();
  }
}

/* ---------- 7. Faixa em movimento ---------- */
const mq1 = $("#mq1"), mq2 = $("#mq2");
let mqX = 0;

/* ---------- 8. Cena: COMO FUNCIONA (horizontal) ---------- */
const track = $("#track"), panels = $$("#track .panel[data-step]"), dots = $$(".track-dots b");
const typedEl = $("#typed"), typedFull = "Robson";
const mini = $("#miniBoard");
mini.innerHTML = Array.from({ length: 64 }, (_, i) => { const r = 7 - (i >> 3), f = i & 7; return `<i class="${(r + f) % 2 ? "l" : "d"}" data-f="${f}" data-r="${r}"></i>`; }).join("");
const miniDots = [mini.querySelector('[data-f="5"][data-r="2"]'), mini.querySelector('[data-f="7"][data-r="2"]'), mini.querySelector('[data-f="4"][data-r="3"]'), mini.querySelector('[data-f="4"][data-r="2"]')];
function comoScene(p) {
  const max = track.scrollWidth - vw;
  track.style.transform = `translateX(${-eInOut(seg(p, 0.03, 0.92)) * max}px)`;
  panels.forEach((pn, i) => {
    const r = pn.getBoundingClientRect();
    const q = RM ? 1 : clamp((vw * 0.98 - (r.left + r.width / 2)) / (vw * 0.48));
    dots[i].style.transform = `scaleX(${q})`;
    if (i === 0) {
      typedEl.textContent = typedFull.slice(0, Math.round(seg(q, 0.1, 0.45) * typedFull.length));
      $("#pillCor").classList.toggle("on", q > 0.5);
      $("#pillTempo").classList.toggle("on", q > 0.62);
      $("#goBtn").style.transform = `scale(${q > 0.72 && q < 0.85 ? 0.92 : 1})`;
      $("#okMsg").classList.toggle("on", q > 0.85);
    } else if (i === 1) {
      const a = eBack(seg(q, 0.05, 0.4));
      $("#bubLink").style.transform = `scale(${a})`; $("#bubLink").style.opacity = seg(q, 0.05, 0.2);
      $("#ticks").classList.toggle("read", q > 0.5);
      [["#bub2", 0.55], ["#bub3", 0.78]].forEach(([s, t]) => { const b = eBack(seg(q, t, t + 0.18)); $(s).style.transform = `scale(${b})`; $(s).style.opacity = seg(q, t, t + 0.06); });
    } else {
      $("#avW").classList.toggle("on", q > 0.12); $("#avB").classList.toggle("on", q > 0.24);
      const fase = q < 0.4 ? -1 : q < 0.62 ? 0 : q < 0.82 ? 1 : 2;
      miniDots.forEach((d, k) => d.classList.toggle("on", fase === 0 ? k < 2 : fase === 2 ? k >= 2 : false));
      $("#avW").classList.toggle("vez", fase === 0 || fase === 2); $("#avB").classList.toggle("vez", fase === 1);
    }
  });
}

/* ---------- 9. Cena: A PARTIDA (xeque-mate pela rolagem) ---------- */
const board3d = $("#board3d"), sqsEl = $("#sqs");
const backRank = ["R", "N", "B", "Q", "K", "B", "N", "R"];
const startPos = {};
backRank.forEach((t, f) => { startPos[`${f},0`] = ["w", t]; startPos[`${f},7`] = ["b", t]; startPos[`${f},1`] = ["w", "P"]; startPos[`${f},6`] = ["b", "P"]; });
let html3d = "";
for (let row = 0; row < 8; row++) for (let f = 0; f < 8; f++) {
  const r = 7 - row, pc = startPos[`${f},${r}`];
  html3d += `<div class="sq ${(f + r) % 2 ? "l" : "d"}" data-f="${f}" data-r="${r}">${pc ? `<div class="pz3" data-f="${f}" data-r="${r}">${MM.piece(pc[0], pc[1], 'preserveAspectRatio="xMidYMax meet"')}</div>` : ""}</div>`;
}
sqsEl.innerHTML = html3d;
const sqAt = (f, r) => sqsEl.querySelector(`.sq[data-f="${f}"][data-r="${r}"]`);
const pcAt = (f, r) => sqsEl.querySelector(`.pz3[data-f="${f}"][data-r="${r}"]`);
// Mate do pastor: [peça (casa de origem), de, para, início, fim, salto?]
const MOVES = [
  [[4, 1], [4, 1], [4, 3], 0.16, 0.23], [[4, 6], [4, 6], [4, 4], 0.27, 0.34],
  [[5, 0], [5, 0], [2, 3], 0.38, 0.45], [[1, 7], [1, 7], [2, 5], 0.49, 0.56, true],
  [[3, 0], [3, 0], [7, 4], 0.6, 0.67], [[6, 7], [6, 7], [5, 5], 0.71, 0.78, true],
  [[3, 0], [7, 4], [5, 6], 0.82, 0.89],
];
const CAPS = [
  ["Pronto?", "As 32 peças estão no tabuleiro. As brancas começam."],
  ["1. e4", "O peão do rei avança duas casas e abre caminho para o bispo e a dama."],
  ["1… e5", "As pretas respondem do mesmo jeito e disputam o centro."],
  ["2. Bc4", "O bispo branco mira a casa f7, o ponto fraco perto do rei preto."],
  ["2… Cc6", "O cavalo preto sai e protege o peão do centro."],
  ["3. Dh5", "A dama entra no ataque. Agora são duas peças mirando f7."],
  ["3… Cf6??", "O cavalo ataca a dama, mas deixa f7 sem defesa."],
  ["4. Dxf7#", "A dama captura em f7, protegida pelo bispo. O rei não tem para onde ir: xeque-mate."],
];
$("#lance").innerHTML = CAPS.map(([b, t], i) => `<div><b class="${i === 7 ? "mate" : ""}">${b}</b><p>${t}</p></div>`).join("");
$("#ficha").innerHTML = ["1. e4", "e5", "2. Bc4", "Cc6", "3. Dh5", "Cf6??", "4. Dxf7#"].map((m) => `<span>${m}</span>`).join("");
const capDivs = $$("#lance>div"), fichaSp = $$("#ficha span"), mateBig = $("#mateBig");
const movers = MOVES.map((m) => ({ el: pcAt(...m[0]), o: m[0] }));
const victim = pcAt(5, 6), bKing = pcAt(4, 7), kingSq = sqAt(4, 7);
const allPz = $$(".pz3", sqsEl);
let lastCap = -1;
function partidaScene(p) {
  const tin = eInOut(seg(p, 0, 0.12));
  const t = tin * 52, z = lerp(-32, 0, tin) + Math.sin(p * Math.PI * 2) * 3;
  board3d.style.transform = `rotateX(${t}deg) rotateZ(${z}deg) scale(${0.84 + tin * 0.16})`;
  const sq = board3d.clientWidth / 8;
  // posição atual de cada peça que se move
  const posOf = new Map();
  MOVES.forEach(([o, de, para, a, b, hop]) => {
    const key = o.join(",");
    const j = eInOut(seg(p, a, b));
    if (p < a) { if (!posOf.has(key)) posOf.set(key, { f: o[0], r: o[1], h: 0 }); return; }
    const f = lerp(de[0], para[0], j), r = lerp(de[1], para[1], j);
    posOf.set(key, { f, r, h: Math.sin(j * Math.PI) * sq * (hop ? 1.0 : 0.3) });
  });
  const topple = eInOut(seg(p, 0.91, 0.97)) * 78;
  allPz.forEach((el) => {
    const f0 = +el.dataset.f, r0 = +el.dataset.r, key = f0 + "," + r0;
    const ps = posOf.get(key) || { f: f0, r: r0, h: 0 };
    const extra = el === bKing ? ` rotate(${topple}deg)` : "";
    el.style.transform = `translate(${(ps.f - f0) * sq}px, ${-(ps.r - r0) * sq}px) rotateZ(${-z}deg) rotateX(${-t}deg) translateY(${-ps.h}px)${extra}`;
  });
  // peão de f7 capturado
  const cap = seg(p, 0.86, 0.89);
  victim.style.opacity = 1 - cap;
  // destinos piscando antes de cada lance e destaque do último lance
  $$(".sq.dot,.sq.last", sqsEl).forEach((s) => s.classList.remove("dot", "last"));
  let feitos = 0;
  MOVES.forEach(([o, de, para, a, b], i) => {
    if (p > a - 0.05 && p < a + 0.01) sqAt(...para).classList.add("dot");
    if (p >= b) feitos = i + 1;
  });
  if (feitos) { const m = MOVES[feitos - 1]; sqAt(...m[1]).classList.add("last"); sqAt(...m[2]).classList.add("last"); }
  const mate = p > 0.895;
  kingSq.classList.toggle("chk", mate);
  mateBig.classList.toggle("on", mate);
  // legenda
  let ci = 0;
  MOVES.forEach((m, i) => { if (p >= m[3] - 0.02) ci = i + 1; });
  if (ci !== lastCap) { capDivs.forEach((d, i) => d.classList.toggle("on", i === ci)); lastCap = ci; }
  fichaSp.forEach((s, i) => { s.classList.toggle("on", i < feitos); s.classList.toggle("now", i === ci - 1); });
}

/* ---------- 10. Cena: AS PEÇAS ---------- */
const GAL = [
  ["w", "K", "O <span>Rei</span>", "Anda uma casa em qualquer direção. Se ele cair em xeque-mate, a partida acaba.", "Peça mais importante"],
  ["w", "Q", "A <span>Dama</span>", "A peça mais forte: anda quantas casas quiser, em linha reta ou na diagonal.", "Vale 9 pontos"],
  ["b", "R", "A <span>Torre</span>", "Corre pelas linhas e colunas. Junto com o rei, faz o roque.", "Vale 5 pontos"],
  ["b", "B", "O <span>Bispo</span>", "Desliza pelas diagonais e nunca troca a cor da casa.", "Vale 3 pontos"],
  ["w", "N", "O <span>Cavalo</span>", "Anda em L e é a única peça que pula por cima das outras.", "Vale 3 pontos"],
  ["b", "P", "O <span>Peão</span>", "Avança uma casa (duas na primeira vez) e captura na diagonal. Se chegar ao fim do tabuleiro, vira outra peça.", "Vale 1 ponto"],
];
function alvos(t) { // casas a partir de d4 (f=3, r=3)
  const out = [], add = (f, r) => { if (f >= 0 && f < 8 && r >= 0 && r < 8) out.push(f + "," + r); };
  const ray = (df, dr) => { for (let k = 1; k < 8; k++) add(3 + df * k, 3 + dr * k); };
  if (t === "K") for (const [a, b] of [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]]) add(3 + a, 3 + b);
  if (t === "Q" || t === "R") [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([a, b]) => ray(a, b));
  if (t === "Q" || t === "B") [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([a, b]) => ray(a, b));
  if (t === "N") for (const [a, b] of [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]]) add(3 + a, 3 + b);
  if (t === "P") { add(3, 4); add(2, 4); add(4, 4); }
  return out;
}
$("#bigs").innerHTML = GAL.map(([c, t]) => `<div class="big">${MM.piece(c, t)}</div>`).join("");
$("#pcInfo").innerHTML = GAL.map(([c, t, nm, d, v]) => {
  const al = alvos(t);
  const grid = Array.from({ length: 64 }, (_, i) => { const r = 7 - (i >> 3), f = i & 7, k = f + "," + r; const n = al.indexOf(k);
    return `<i class="${(f + r) % 2 ? "l" : "d"}${k === "3,3" ? " me" : ""}${n >= 0 ? " o" : ""}" style="--k:${n * 40}ms"></i>`; }).join("");
  return `<div><div class="nm">${nm}</div><p class="lead">${d}</p><span class="tag" style="justify-self:start">${v}</span><div class="moves-grid" aria-hidden="true">${grid}</div></div>`;
}).join("");
$("#pcCount").innerHTML = GAL.map(() => "<i></i>").join("");
const bigs = $$("#bigs .big"), infos = $$("#pcInfo>div"), counts = $$("#pcCount i");
let galIdx = -1;
function pecasScene(p) {
  const x = seg(p, 0.04, 0.96) * GAL.length;
  const idx = Math.min(GAL.length - 1, Math.floor(x));
  const lp = x - idx;                       // progresso dentro da peça atual
  if (idx !== galIdx) {
    galIdx = idx;
    infos.forEach((d, i) => d.classList.toggle("on", i === idx));
    counts.forEach((c, i) => c.classList.toggle("on", i <= idx));
    // reinicia a animação dos pontos de movimento
    const g = infos[idx].querySelector(".moves-grid"); g.style.display = "none"; void g.offsetWidth; g.style.display = "";
  }
  const now = performance.now();
  bigs.forEach((b, i) => {
    const d = i - x + 0.5;                  // distância até o centro (em peças)
    const vis = clamp(1 - Math.max(0, Math.abs(d) - 0.32) * 2.6);
    const bob = RM ? 0 : Math.sin(now / 700 + i) * 10;
    b.style.opacity = vis;
    b.style.transform = `translate(-50%, -50%) translate(${d * -60}%, ${bob - (1 - vis) * 40}px) rotate(${d * -18}deg) rotateY(${d * 50}deg) scale(${0.6 + vis * 0.4})`;
  });
}

/* ---------- 11. Cena: RELÓGIO ---------- */
const THINK = [40, 30, 55, 45, 70, 60, 90, 80, 120, 120, 180, 170, 31];   // brancas e pretas alternadas (segundos)
const clk = $("#clk"), tW = $("#tW"), tB = $("#tB"), faceW = $("#faceW"), faceB = $("#faceB"), btnL = $("#btnL"), btnR = $("#btnR");
const fmtT = (s) => { s = Math.max(0, Math.ceil(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
function relogioScene(p) {
  const s = eOut(seg(p, 0, 0.25));
  clk.style.transform = `scale(${0.7 + s * 0.3}) rotateX(${18 - s * 6}deg) rotateY(${-28 + p * 56}deg)`;
  const x = seg(p, 0.12, 0.95) * THINK.length;
  let w = 600, b = 600;
  THINK.forEach((tt, i) => { const part = clamp(x - i); if (i % 2) b -= tt * part; else w -= tt * part; });
  tW.textContent = fmtT(w); tB.textContent = fmtT(b);
  const vez = Math.min(THINK.length - 1, Math.floor(x)) % 2;  // 0: brancas pensando
  faceW.classList.toggle("on", vez === 0); faceB.classList.toggle("on", vez === 1);
  faceW.classList.toggle("low", w < 20); faceB.classList.toggle("low", b < 20);
  btnL.classList.toggle("down", vez === 1); btnR.classList.toggle("down", vez === 0);
}

/* ---------- 12. Cartões empilhados ---------- */
const scards = $$(".scard");
function stackScene() {
  scards.forEach((c, i) => {
    const nx = scards[i + 1];
    let q = 0;
    if (nx) { const t = nx.getBoundingClientRect().top, me = c.getBoundingClientRect().top; q = clamp(1 - (t - me) / (vh * 0.75)); }
    c.style.transform = `scale(${1 - q * 0.08})`;
    c.style.filter = `brightness(${1 - q * 0.4})`;
    const art = c.querySelector(".art"), r = c.getBoundingClientRect();
    art.style.transform = `translateY(${(r.top - vh / 2) * -0.12}px) rotate(${(r.top - vh / 2) * 0.02 + 8}deg)`;
  });
}

/* ---------- 13. Explosão de fichas (chamada final) ---------- */
const burst = $("#burst"), bctx = burst.getContext("2d");
let bits = [];
function doBurst(el) {
  if (RM) return;
  const r = el.getBoundingClientRect(), br = burst.getBoundingClientRect();
  const cx = (r.left + r.width / 2 - br.left) * DPR, cy = (r.top + r.height / 2 - br.top) * DPR;
  for (let i = 0; i < 36; i++) { const a = Math.random() * 6.28, v = (6 + Math.random() * 12) * DPR; bits.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 6 * DPR, r: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.4, f: Math.random() * 6.28, k: kinds[i % kinds.length], life: 1 }); }
}
$$("[data-burst]").forEach((b) => { b.addEventListener("pointerenter", () => doBurst(b)); b.addEventListener("click", () => doBurst(b)); });
function drawBurst() {
  if (!bits.length) return;
  bctx.clearRect(0, 0, burst.width, burst.height);
  bits = bits.filter((b) => b.life > 0);
  for (const b of bits) {
    b.x += b.vx; b.y += b.vy; b.vy += 0.5 * DPR; b.vx *= 0.985; b.r += b.vr; b.f += 0.2; b.life -= 0.012;
    const s = 34 * DPR;
    bctx.save(); bctx.globalAlpha = clamp(b.life * 1.5); bctx.translate(b.x, b.y); bctx.rotate(b.r); bctx.scale(1, Math.max(0.15, Math.abs(Math.cos(b.f))));
    bctx.drawImage(chipImgs[b.k], -s / 2, -s / 2, s, s); bctx.restore();
  }
  if (!bits.length) bctx.clearRect(0, 0, burst.width, burst.height);
}

/* ---------- 14. Laço principal ---------- */
const scenes = [
  [hero, heroScene, 0], [$("#como"), comoScene, 1], [$("#partida"), partidaScene, 0.97], [$("#pecas"), pecasScene, 0.5], [$("#relogio"), relogioScene, 0.5],
];
function progressOf(el) {
  const r = el.getBoundingClientRect();
  const total = r.height - vh;
  return { p: total > 0 ? clamp(-r.top / total) : 0, on: r.bottom > -50 && r.top < vh + 50 };
}
let vel = 0;
function frame(t) {
  const y = scrollY;
  vel = lerp(vel, y - lastY, 0.2);
  // navegação + barra
  nav.classList.toggle("solid", y > 40);
  if (Math.abs(y - lastY) > 2) nav.classList.toggle("hide", y > lastY && y > 400);
  lastY = y;
  bar.style.transform = `scaleX(${y / Math.max(1, document.documentElement.scrollHeight - vh)})`;
  // cenas
  for (const [el, fn, rest] of scenes) {
    const { p, on } = progressOf(el);
    if (on) fn(RM ? rest : p);
  }
  stackScene();
  // faixa
  if (!RM) {
    mqX -= 0.6 + Math.abs(vel) * 0.35;
    const w1 = mq1.scrollWidth / 3;
    if (-mqX > w1) mqX += w1;
    const sk = clamp(vel * 0.25, -12, 12);
    mq1.style.transform = `translateX(${mqX}px) skewX(${-sk}deg)`;
    mq2.style.transform = `translateX(${-w1 - mqX}px) skewX(${sk}deg)`;
  }
  // canvases
  const hp = progressOf(hero);
  if (!RM && hp.on) drawRain(hp.p, vel);
  if (!RM) drawDust(t);
  drawBurst();
  // cursor
  if (fine) {
    cur.style.transform = `translate(${pointer.x}px, ${pointer.y}px)`;
    ringPos.x = lerp(ringPos.x, pointer.x, 0.18); ringPos.y = lerp(ringPos.y, pointer.y, 0.18);
    ring.style.transform = `translate(${ringPos.x}px, ${ringPos.y}px)`;
  }
  // seção final: título cresce ao chegar
  const fr = $("#final").getBoundingClientRect();
  if (fr.top < vh) { const q = RM ? 1 : eOut(clamp(1 - fr.top / vh)); $("#final h2").style.transform = `scale(${0.75 + q * 0.25})`; }
  requestAnimationFrame(frame);
}
function drawDust(t) {
  const w = dust.width, h = dust.height;
  dctx.clearRect(0, 0, w, h);
  for (const m of motes) {
    m.y -= m.s * 0.0009 + vel * 0.00004 * m.r; m.x += Math.sin(t / 2400 + m.ph) * 0.00025;
    if (m.y < -0.02) m.y = 1.02; if (m.y > 1.02) m.y = -0.02;
    const tw = 0.6 + Math.sin(t / 600 + m.ph) * 0.4;
    dctx.globalAlpha = m.a * tw;
    dctx.fillStyle = m.r > 1.4 ? "#2ee59d" : "#e2b85c";
    dctx.beginPath(); dctx.arc(m.x * w, m.y * h, m.r * DPR, 0, 6.28); dctx.fill();
  }
}
function resize() {
  vw = innerWidth; vh = innerHeight; DPR = Math.min(2, devicePixelRatio || 1);
  [dust, rain, burst].forEach(sizeCanvas);
}
addEventListener("resize", resize);
resize();
mq.addEventListener("change", () => { RM = mq.matches; document.documentElement.classList.toggle("rm", RM); });
requestAnimationFrame(frame);
}
