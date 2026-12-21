/* =====================================================================
   MESA MESTRE — MOTOR DE ROLAGEM CINEMATOGRÁFICA (sem dependências)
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
$("#ldStack").innerHTML = ["onyx", "gold", "mint"].map((k) => `<div>${MM.chip(k, 110)}</div>`).join("");
$("#okIc").innerHTML = `<span style="color:var(--mint)">${MM.icon("shield", 40, 1.8)}</span>`;
$("#bubLogo").innerHTML = MM.logoMark(44);
$("#feltTex").style.backgroundImage = `url("data:image/svg+xml,${encodeURIComponent(MM.feltTexture())}")`;
[["#f1", "gold", 92], ["#f2", "ruby", 70], ["#f3", "mint", 84], ["#f4", "onyx", 64]].forEach(([s, k, z]) => ($(s).innerHTML = MM.chip(k, small ? z * 0.6 : z)));
document.body.insertAdjacentHTML("afterbegin", MM.pieceSheet());

// Faixa em movimento
const mqWords = ["Poker entre amigos", "Xadrez 3D", "Convite pelo WhatsApp", "Fichas virtuais", "Sem baixar nada"];
const mqHTML = (n) => Array.from({ length: n }, () => mqWords.map((w, i) => `<span class="it">${w}<span class="s">${MM.suit("shdc"[i % 4], i % 2 ? "#e0464f" : "#e2b85c")}</span></span>`).join("")).join("");
$("#mq1").innerHTML = mqHTML(3); $("#mq2").innerHTML = mqHTML(3);

// Recursos
const feats = [
  ["chat", "Convite pelo WhatsApp", "Um link pronto para mandar no grupo. Quem toca, entra direto na sua mesa."],
  ["browser", "Sem baixar nada", "Abre no navegador do celular ou do computador. Nada de loja de aplicativos."],
  ["chips", "Fichas virtuais grátis", "Cada jogador começa com fichas de diversão. Ninguém paga, ninguém perde dinheiro."],
  ["crown", "Você é o anfitrião", "Quem cria a mesa comanda: escolhe as fichas e convida quem quiser."],
  ["phone", "Feito para o celular", "Botões grandes, leitura fácil e tudo no tamanho do dedo."],
  ["knight", "Xadrez 3D com amigos", "O mesmo convite por link, agora também para partidas de xadrez com relógio e revanche."],
];
$("#feats").innerHTML = feats.map(([ic, t, d], i) => `<article class="feat" data-reveal style="--d:${(i % 3) * 120}ms"><div class="ico">${MM.icon(ic, 30, 1.6)}</div><h3>${t}</h3><p>${d}</p></article>`).join("");

// Cartões empilhados
const quem = [
  ["A turma do trabalho", "O happy hour continua depois do expediente, cada um da sua casa.", MM.card("A", "s", 300)],
  ["A família no domingo", "Do avô ao primo mais novo de 18, todo mundo na mesma mesa.", MM.chip("gold", 300)],
  ["Os amigos de infância", "Cada um mora numa cidade. A mesa junta todo mundo de novo.", MM.card("K", "h", 300)],
  ["Quem gosta de estratégia", "Treine leitura de jogo e encare também o xadrez 3D.", MM.piece("w", "N", 'width="300" height="450"')],
];
$("#stackWrap").innerHTML = quem.map(([t, d, art]) => `<article class="scard"><div><h3>${t}</h3><p>${d}</p></div><div class="art" aria-hidden="true">${art}</div></article>`).join("");

// Dúvidas
const faq = [
  ["Precisa pagar alguma coisa?", "Não. O Mesa Mestre usa fichas virtuais e gratuitas, só para diversão."],
  ["Dá para ganhar ou perder dinheiro?", "Não. As fichas não podem ser compradas, vendidas, trocadas nem resgatadas, e não têm valor em dinheiro."],
  ["Preciso baixar algum aplicativo?", "Não. Tudo funciona no navegador do celular ou do computador. É só abrir o link."],
  ["Como eu chamo meus amigos?", "Depois de criar a mesa, mande o link pelo WhatsApp. Quem tocar nele informa o nome e já entra."],
  ["O que preciso para me cadastrar?", "Só o seu nome e o celular. O seu número não aparece para os outros jogadores."],
  ["Quem pode jogar?", "Somente maiores de 18 anos."],
  ["Tem xadrez também?", "Sim. Na Mesa Mestre você escolhe: mesa de poker ou mesa de xadrez 3D, com o mesmo convite por link."],
];
$("#faq").innerHTML = faq.map(([q, a]) => `<details><summary>${q}<span class="pl">${MM.icon("plus", 18, 2.2)}</span></summary><div class="ans"><div><p>${a}</p></div></div></details>`).join("");

// Lista do xadrez
const xz = [["crown", "Peças Staunton em marfim e ébano"], ["spark", "Peças que deslizam, levitam e tombam no mate"], ["timer", "Relógio, empate e revanche"], ["phone", "Modo 3D ou plano, à sua escolha"]];
$("#xzList").innerHTML = xz.map(([ic, t]) => `<li><span>${MM.icon(ic, 20)}</span>${t}</li>`).join("");

// Órbita de fichas na chamada final
$("#orbit").innerHTML = ["mint", "gold", "ruby", "onyx", "ivory", "gold"].map((k, i) => `<div style="--k:${i}">${MM.chip(k, small ? 40 : 60)}</div>`).join("");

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

/* ---------- 6. Cena: HERO ---------- */
const hero = $("#hero"), heroIn = $("#heroIn"), fanEl = $("#fan");
const fanCards = [["10", "s"], ["J", "s"], ["A", "s"], ["Q", "s"], ["K", "s"]];
fanEl.style.setProperty("--cw", small ? "96px" : "150px");
fanEl.innerHTML = fanCards.map(([r, s]) => `<div class="cd">${MM.card(r, s, 150)}</div>`).join("");
const fanDivs = $$(".cd", fanEl);
const floats = $$("#hero .float"), cue = $(".scroll-cue");

// chuva de fichas (canvas)
const rain = $("#rain"), rctx = rain.getContext("2d");
const chipImgs = {};
Object.keys(MM.chipColors).forEach((k) => { const img = new Image(); img.src = "data:image/svg+xml," + encodeURIComponent(MM.chip(k, 120).replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"')); chipImgs[k] = img; });
const kinds = Object.keys(MM.chipColors);
const drops = Array.from({ length: small ? 14 : 24 }, () => newDrop(true));
function newDrop(any) { const z = Math.random(); return { x: Math.random(), y: any ? Math.random() : -0.15, z, k: kinds[(Math.random() * kinds.length) | 0], rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.06, flip: Math.random() * 6.28, vf: 0.02 + Math.random() * 0.05, v: 0.0012 + z * 0.0028 }; }

function heroScene(p) {
  const it = RM ? 1 : eOut(clamp((performance.now() - introStart) / 1400));       // entrada inicial
  const rise = eOut(seg(p, 0, 0.38)), blast = eInOut(seg(p, 0.5, 1));
  // Texto sai para cima, com desfoque
  heroIn.style.transform = `translateY(${-rise * vh * 0.32}px) scale(${1 - rise * 0.12})`;
  heroIn.style.opacity = 1 - seg(p, 0.04, 0.3);
  heroIn.style.filter = `blur(${seg(p, 0.06, 0.32) * 12}px)`;
  // Leque de cartas: nasce embaixo, sobe e abre; depois explode na tela
  const cw = small ? 96 : 150;
  const baseY = lerp(vh * (small ? 0.47 : vh < 760 ? 0.74 : 0.57), vh * 0.02, rise) + (1 - it) * vh * 0.3;   // relativo ao centro da tela
  cue.style.opacity = 1 - seg(p, 0, 0.06);
  fanDivs.forEach((d, i) => {
    const k = i - 2;
    const open = lerp(4, 14, it) + rise * 10;
    const rot = k * open + blast * k * 28 + pointer.nx * 6;
    const x = k * (cw * 0.18 + rise * cw * 0.38) + blast * k * vw * 0.22;
    const y = baseY - Math.abs(k) * rise * 10 - blast * (vh * 0.15 + Math.abs(k) * 40) + (k === 0 ? -blast * vh * 0.1 : 0);
    const sc = 1 + rise * 0.25 + blast * (small ? 0.5 : 0.9);
    d.style.transform = `translate(${x}px, ${y}px) rotate(${rot}deg) rotateX(${pointer.ny * -12}deg) rotateY(${pointer.nx * 14 + blast * k * 25}deg) scale(${sc})`;
    d.style.opacity = 1 - seg(p, 0.86, 1);
  });
  floats.forEach((f) => {
    const dp = +f.dataset.depth;
    f.style.transform = `translate(${pointer.nx * dp * 30}px, ${pointer.ny * dp * 30 - p * dp * 220}px) rotate(${p * dp * 120 + Math.sin(performance.now() / 900 + dp) * 6}deg)`;
  });
}
function drawRain(p, vel) {
  const w = rain.width, h = rain.height;
  rctx.clearRect(0, 0, w, h);
  const boost = 1 + p * 3 + Math.min(4, Math.abs(vel) * 0.04);
  for (const d of drops) {
    d.y += d.v * boost; d.rot += d.vr; d.flip += d.vf;
    if (d.y > 1.15) Object.assign(d, newDrop(false));
    const size = (18 + d.z * 46) * DPR * (small ? 0.75 : 1);
    const img = chipImgs[d.k]; if (!img.complete) continue;
    rctx.save();
    rctx.globalAlpha = 0.2 + d.z * 0.55;
    rctx.translate(d.x * w, d.y * h); rctx.rotate(d.rot); rctx.scale(1, Math.max(0.12, Math.abs(Math.cos(d.flip))));
    if (d.z < 0.35) rctx.filter = "blur(2px)";
    rctx.drawImage(img, -size / 2, -size / 2, size, size);
    rctx.restore();
  }
}

/* ---------- 7. Faixa em movimento ---------- */
const mq1 = $("#mq1"), mq2 = $("#mq2");
let mqX = 0;

/* ---------- 8. Cena: COMO FUNCIONA (horizontal) ---------- */
const track = $("#track"), panels = $$("#track .panel[data-step]"), dots = $$(".track-dots b");
const typedEl = $("#typed"), typedFull = "Sexta dos amigos";
const seatPos = [[50, -8], [88, 8], [106, 55], [80, 104], [20, 104], [-6, 55]];
const seatNames = ["R", "K", "M", "A", "J", "L"];
$("#miniTable").insertAdjacentHTML("beforeend", seatPos.map(([x, y], i) => `<div class="seat" style="left:${x}%;top:${y}%">${seatNames[i]}</div>`).join(""));
$("#miniPot").innerHTML = ["gold", "mint", "ruby"].map((k) => `<div>${MM.chip(k, 52)}</div>`).join("");
const seats = $$("#miniTable .seat"), potChips = $$("#miniPot>div");
function comoScene(p) {
  const max = track.scrollWidth - vw;
  track.style.transform = `translateX(${-eInOut(seg(p, 0.03, 0.92)) * max}px)`;
  panels.forEach((pn, i) => {
    const r = pn.getBoundingClientRect();
    const q = RM ? 1 : clamp((vw * 0.98 - (r.left + r.width / 2)) / (vw * 0.48));
    dots[i].style.transform = `scaleX(${q})`;
    pn.style.setProperty("--q", q);
    if (i === 0) {
      typedEl.textContent = typedFull.slice(0, Math.round(seg(q, 0.1, 0.6) * typedFull.length));
      $("#pillChips").classList.toggle("on", q > 0.62);
      $("#goBtn").style.transform = `scale(${q > 0.72 && q < 0.85 ? 0.92 : 1})`;
      $("#okMsg").classList.toggle("on", q > 0.85);
    } else if (i === 1) {
      const a = eBack(seg(q, 0.05, 0.4));
      $("#bubLink").style.transform = `scale(${a})`; $("#bubLink").style.opacity = seg(q, 0.05, 0.2);
      $("#ticks").classList.toggle("read", q > 0.5);
      [["#bub2", 0.55], ["#bub3", 0.78]].forEach(([s, t]) => { const b = eBack(seg(q, t, t + 0.18)); $(s).style.transform = `scale(${b})`; $(s).style.opacity = seg(q, t, t + 0.06); });
    } else {
      seats.forEach((s, k) => s.classList.toggle("on", q > 0.1 + k * 0.11));
      potChips.forEach((c, k) => c.classList.toggle("on", q > 0.78 + k * 0.06));
    }
  });
}

/* ---------- 9. Cena: POKER ---------- */
const ptable = $("#ptable");
// posições em % da mesa
const P = small ? {   // mesa oval em pé no celular
  deck: [80, 72],
  you: [[42, 80], [58, 80]],
  board: [[16, 52], [33, 52], [50, 52], [67, 52], [84, 52]],
  opp: [[[9, 27], [15, 29]], [[25, 12], [32, 11]], [[68, 11], [75, 12]], [[85, 29], [91, 27]]],
  seats: [[50, 103, "Você", "you"], [3, 18, "Kelly", ""], [27, -5, "Marcos", ""], [73, -5, "Ana", ""], [97, 18, "João", ""]],
} : {
  deck: [83, 30],
  you: [[45, 76], [55, 76]],
  board: [[30, 52], [40, 52], [50, 52], [60, 52], [70, 52]],
  opp: [[[11, 44], [16, 46]], [[27, 13], [32, 12]], [[68, 12], [73, 13]], [[84, 46], [89, 44]]],
  seats: [[50, 104, "Você", "you"], [-3, 52, "Kelly", ""], [20, -6, "Marcos", ""], [80, -6, "Ana", ""], [103, 52, "João", ""]],
};
const hands = { you: [["A", "s"], ["K", "s"]], board: [["Q", "s"], ["J", "s"], ["10", "s"], ["7", "h"], ["3", "d"]], opp: [[["9", "h"], ["9", "c"]], [["K", "d"], ["7", "c"]], [["Q", "h"], ["J", "d"]], [["4", "s"], ["4", "d"]]] };
const mkCard = (r, s) => { const d = document.createElement("div"); d.className = "pc"; d.innerHTML = `<div class="b">${MM.cardBack(100)}</div><div class="f">${MM.card(r, s, 100)}</div>`; ptable.appendChild(d); return d; };
ptable.insertAdjacentHTML("beforeend", P.seats.map(([x, y, n, c]) => `<div class="pseat ${c}" style="left:${x}%;top:${y}%"><div class="av">${n[0]}</div>${n}</div>`).join(""));
const deckCards = [0, 1, 2].map(() => { const d = document.createElement("div"); d.className = "pc"; d.innerHTML = `<div class="b">${MM.cardBack(100)}</div>`; ptable.appendChild(d); return d; });
const youC = hands.you.map(([r, s]) => mkCard(r, s));
const boardC = hands.board.map(([r, s]) => mkCard(r, s));
const oppC = hands.opp.map((h) => h.map(([r, s]) => mkCard(r, s)));
$("#potStk").innerHTML = ["onyx", "ruby", "gold", "mint", "ivory", "gold"].map((k, i) => `<div style="transform:translateY(${-i * 7}px)">${MM.chip(k, 70)}</div>`).join("");
const potLayers = $$("#potStk>div"), potVal = $("#potVal"), steps = $$("#pkSteps span"), handName = $("#handName");
const potStk = $("#potStk");
function placeCard(el, from, to, d, f, rotEnd = 0, lift = 0) {
  const W = ptable.clientWidth, H = ptable.clientHeight;
  const e = eOut(d);
  const x = lerp(from[0], to[0], e) / 100 * W, y = lerp(from[1], to[1], e) / 100 * H - Math.sin(e * Math.PI) * H * 0.12;
  const rz = lerp(-40, rotEnd, e);
  const fl = eInOut(f);
  const pop = 1 + Math.sin(fl * Math.PI) * 0.22 + lift;
  el.style.transform = `translate(${x}px, ${y}px) rotate(${rz}deg) rotateY(${fl * 180}deg) scale(${pop})`;
  el.style.opacity = d > 0 ? 1 : 0;
}
let lastPot = -1;
function pokerScene(p) {
  const W = ptable.clientWidth, H = ptable.clientHeight;
  deckCards.forEach((d, i) => { d.style.transform = `translate(${P.deck[0] / 100 * W + i * 1.5}px, ${P.deck[1] / 100 * H - i * 1.5}px) rotate(-8deg)`; d.style.opacity = 1 - seg(p, 0.76, 0.8); });
  // Pré-flop
  youC.forEach((c, i) => placeCard(c, P.deck, P.you[i], seg(p, 0.04 + i * 0.05, 0.12 + i * 0.05), seg(p, 0.18 + i * 0.02, 0.26 + i * 0.02), i ? 6 : -6, 0));
  oppC.forEach((h, k) => h.forEach((c, i) => placeCard(c, P.deck, P.opp[k][i], seg(p, 0.06 + k * 0.02 + i * 0.04, 0.14 + k * 0.02 + i * 0.04), seg(p, 0.8 + k * 0.012, 0.86 + k * 0.012), (i ? 8 : -8), -0.15)));
  // Flop, turn e river
  const win = p > 0.86;
  boardC.forEach((c, i) => {
    const t = i < 3 ? [0.3 + i * 0.035, 0.38 + i * 0.035, 0.4 + i * 0.03, 0.48 + i * 0.03] : i === 3 ? [0.52, 0.57, 0.58, 0.63] : [0.66, 0.71, 0.72, 0.77];
    placeCard(c, P.deck, P.board[i], seg(p, t[0], t[1]), seg(p, t[2], t[3]), 0, win && i < 3 ? 0.08 : 0);
    c.classList.toggle("win", win && i < 3);
  });
  youC.forEach((c) => c.classList.toggle("win", win));
  // Rótulos das etapas
  const st = p < 0.28 ? 0 : p < 0.5 ? 1 : p < 0.64 ? 2 : p < 0.78 ? 3 : 4;
  steps.forEach((s, i) => s.classList.toggle("on", i === st));
  // Pote
  const pot = p < 0.2 ? 0 : p < 0.28 ? Math.round(seg(p, 0.2, 0.28) * 400) : p < 0.5 ? 400 : p < 0.6 ? 400 + Math.round(seg(p, 0.5, 0.6) * 500) : p < 0.72 ? 900 : p < 0.8 ? 900 + Math.round(seg(p, 0.72, 0.8) * 1500) : 2400;
  potVal.style.opacity = pot > 0 ? 1 : 0;
  if (pot !== lastPot) { potVal.textContent = p > 0.92 ? "Você leva 2.400" : pot.toLocaleString("pt-BR"); lastPot = pot; }
  if (p > 0.92) potVal.textContent = "Você leva 2.400";
  const visible = Math.ceil(clamp(pot / 2400) * potLayers.length);
  potLayers.forEach((l, i) => (l.style.opacity = i < visible ? 1 : 0));
  // Fichas vão para você no final
  const go = eInOut(seg(p, 0.9, 0.98));
  potStk.style.transform = `translate(0, ${go * H * 0.62}px) scale(${1 - go * 0.3})`;
  handName.classList.toggle("on", win);
}

/* ---------- 10. Cena: XADREZ 3D ---------- */
const board3d = $("#board3d"), sqs = $("#sqs");
const backRank = ["R", "N", "B", "Q", "K", "B", "N", "R"];
const pieceAt = {}; // "f,r" → [cor, tipo]
backRank.forEach((t, f) => { pieceAt[`${f},0`] = ["w", t]; pieceAt[`${f},7`] = ["b", t]; pieceAt[`${f},1`] = ["w", "P"]; pieceAt[`${f},6`] = ["b", "P"]; });
let order = 0; const pz3 = [];
let sqHTML = "";
for (let row = 0; row < 8; row++) for (let f = 0; f < 8; f++) {
  const r = 7 - row, pc = pieceAt[`${f},${r}`];
  sqHTML += `<div class="sq ${(f + r) % 2 ? "l" : "d"}" data-f="${f}" data-r="${r}">${pc ? `<div class="pz3" data-o="${r < 2 ? 15 - (r * 8 + f) % 16 : r * 8 + f - 32}">${MM.piece(pc[0], pc[1], 'preserveAspectRatio="xMidYMax meet"')}</div>` : ""}</div>`;
}
sqs.innerHTML = sqHTML;
$$(".pz3", sqs).forEach((el) => pz3.push(el));
// ordem de queda: brancas e pretas alternadas, de trás para frente
pz3.forEach((el, i) => (el.dataset.o = i));
const knight = $('.sq[data-f="6"][data-r="0"] .pz3', sqs);
const dotSqs = [$('.sq[data-f="5"][data-r="2"]', sqs), $('.sq[data-f="7"][data-r="2"]', sqs)];
function xadrezScene(p) {
  const tilt = eInOut(seg(p, 0.02, 0.4)), z = lerp(-38, 0, eInOut(seg(p, 0.05, 0.5))) + Math.sin(p * 6.28) * 2;
  board3d.style.setProperty("--t", `${tilt * 54}deg`);
  board3d.style.setProperty("--z", `${z}deg`);
  board3d.style.transform = `rotateX(${tilt * 54}deg) rotateZ(${z}deg) scale(${0.82 + tilt * 0.18})`;
  const n = pz3.length;
  pz3.forEach((el, i) => {
    const a = 0.18 + (i / n) * 0.36;
    el.style.setProperty("--drop", (1 - eOut(seg(p, a, a + 0.1))).toFixed(3));
  });
  const showDots = p > 0.62 && p < 0.78;
  dotSqs.forEach((d) => d.classList.toggle("dot", showDots));
  // Cavalo salta g1 → f3
  const j = eInOut(seg(p, 0.72, 0.84));
  const sq = board3d.clientWidth / 8;
  const hop = Math.sin(j * Math.PI) * sq * 1.1;
  knight.style.transform = `translate(${-j * sq}px, ${-j * 2 * sq}px) rotateZ(${-z}deg) rotateX(${-tilt * 54}deg) translateY(${-hop}px)`;
}

/* ---------- 11. Cena: FICHA GIGANTE ---------- */
const coin = $("#coin");
let coinHTML = "";
for (let i = -7; i <= 7; i++) coinHTML += `<div class="edge" style="transform:translateZ(${i}px);background:${i % 2 ? "#0d6b47" : "#f4efe3"}"></div>`;
coinHTML += `<div class="face" style="transform:translateZ(8px)">${MM.chip("mint", 400, "")}</div><div class="face back" style="transform:rotateY(180deg) translateZ(8px)">${MM.chip("gold", 400, "")}</div>`;
coin.innerHTML = coinHTML;
const coinGlow = $("#coinGlow");
function fichasScene(p) {
  const s = eOut(seg(p, 0, 0.35));
  coin.style.transform = `scale(${0.55 + s * 0.5}) rotateX(${14 + Math.sin(p * 9) * 8}deg) rotateY(${p * 900}deg) translateY(${Math.sin(performance.now() / 700) * 6}px)`;
  coinGlow.style.opacity = 0.4 + Math.abs(Math.sin(p * 9)) * 0.6;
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
  [hero, heroScene, 0], [$("#como"), comoScene, 1], [$("#poker"), pokerScene, 0.9], [$("#xadrez"), xadrezScene, 0.9], [$("#fichas"), fichasScene, 0.2],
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
