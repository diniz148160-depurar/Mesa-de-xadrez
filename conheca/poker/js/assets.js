/* =====================================================================
   MESA MESTRE — BIBLIOTECA DE ASSETS EM CÓDIGO (SVG)
   Tudo aqui é desenhado em vetor, sem imagens externas.
   Uso: MM.logo(), MM.chip('mint'), MM.card('A','s'), MM.suit('h'),
        MM.icon('link'), MM.piece('w','N'), MM.pieceSheet()
   ===================================================================== */
(function (global) {
  const MM = global.MM || (global.MM = {});

  /* ---------- Paleta oficial ---------- */
  MM.colors = {
    felt: "#062417", feltDeep: "#03130c", feltLight: "#0d3a25",
    ivory: "#f4efe3", mint: "#2ee59d", gold: "#e2b85c", goldDeep: "#a8792a",
    ruby: "#e0464f", ink: "#0b0f0d", smoke: "#9fb7aa",
  };

  /* ---------- Naipes (viewBox 0 0 100 100) ---------- */
  const SUIT = {
    s: "M50 5C62 25 93 39 93 62c0 16-16 25-30 18-4-2-7-5-9-8 1 10 5 18 13 24H33c8-6 12-14 13-24-2 3-5 6-9 8C23 87 7 78 7 62 7 39 38 25 50 5z",
    h: "M50 93C33 79 6 61 6 36 6 20 18 10 31 10c9 0 15 5 19 12 4-7 10-12 19-12 13 0 25 10 25 26 0 25-27 43-44 57z",
    d: "M50 4Q67 30 89 50 67 70 50 96 33 70 11 50 33 30 50 4z",
    c: "M50 9a19 19 0 0 1 17 27 19 19 0 1 1 1 33c-6 0-11-3-14-7 1 13 6 23 14 34H32c8-11 13-21 14-34-3 4-8 7-14 7a19 19 0 1 1 1-33A19 19 0 0 1 50 9z",
  };
  const RED = { h: 1, d: 1 };
  MM.suitPath = SUIT;
  MM.suit = (s, fill) =>
    `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="${SUIT[s]}" fill="${fill || (RED[s] ? MM.colors.ruby : "#141414")}"/></svg>`;

  /* ---------- Logo: monograma coroa + ficha ---------- */
  MM.logoMark = (size = 48) => `
<svg width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true">
  <defs>
    <linearGradient id="lgG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff1c2"/><stop offset=".45" stop-color="#e2b85c"/><stop offset="1" stop-color="#8a5f1c"/></linearGradient>
    <radialGradient id="lgF" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#14603f"/><stop offset="1" stop-color="#041a10"/></radialGradient>
  </defs>
  <circle cx="32" cy="32" r="30" fill="url(#lgF)" stroke="url(#lgG)" stroke-width="3"/>
  <g stroke="url(#lgG)" stroke-width="3.4" stroke-linecap="round">
    ${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<line x1="32" y1="4.5" x2="32" y2="9.5" transform="rotate(${a} 32 32)"/>`).join("")}
  </g>
  <circle cx="32" cy="32" r="19" fill="none" stroke="#2ee59d" stroke-opacity=".55" stroke-width="1" stroke-dasharray="2 3"/>
  <path d="M19 38 L21 24 L27 31 L32 20 L37 31 L43 24 L45 38 Z" fill="url(#lgG)" stroke="#5c3d0c" stroke-width=".8" stroke-linejoin="round"/>
  <rect x="19" y="39.5" width="26" height="4" rx="1.5" fill="url(#lgG)"/>
  <circle cx="32" cy="19" r="2" fill="#2ee59d"/>
</svg>`;
  MM.logo = (h = 36) => `
<span class="mm-logo" style="display:inline-flex;align-items:center;gap:${h * 0.28}px;height:${h}px">
  ${MM.logoMark(h)}
  <span style="font:800 ${h * 0.5}px/1 'Big Shoulders Display','Arial Narrow',sans-serif;letter-spacing:.06em;color:#f4efe3">MESA<span style="color:#2ee59d"> MESTRE</span></span>
</span>`;

  /* ---------- Fichas de cassino (top view) ---------- */
  const CHIP = {
    mint: ["#2ee59d", "#0d6b47", "#f4efe3"],
    gold: ["#e2b85c", "#7d5718", "#fff6dc"],
    ruby: ["#e0464f", "#7a1820", "#f4efe3"],
    onyx: ["#1b1f1d", "#000", "#e2b85c"],
    ivory: ["#f4efe3", "#a99f88", "#0d3a25"],
  };
  MM.chipColors = CHIP;
  MM.chip = (kind = "mint", size = 120, label = "") => {
    const [c, dark, stripe] = CHIP[kind] || CHIP.mint;
    const id = "ch" + kind + Math.random().toString(36).slice(2, 7);
    let stripes = "";
    for (let i = 0; i < 8; i++)
      stripes += `<rect x="46" y="1.5" width="8" height="15" rx="1.2" fill="${stripe}" transform="rotate(${i * 45} 50 50)"/>`;
    return `
<svg width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true">
  <defs>
    <radialGradient id="${id}" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset=".35" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></radialGradient>
  </defs>
  <circle cx="50" cy="50" r="48" fill="${c}" stroke="${dark}" stroke-width="2"/>
  ${stripes}
  <circle cx="50" cy="50" r="33" fill="${c}" stroke="${stripe}" stroke-width="1.6" stroke-dasharray="3 2.4"/>
  <circle cx="50" cy="50" r="27" fill="${dark}" opacity=".18"/>
  <circle cx="50" cy="50" r="26" fill="none" stroke="${stripe}" stroke-opacity=".7" stroke-width=".8"/>
  ${label
    ? `<text x="50" y="58" text-anchor="middle" font-family="'Big Shoulders Display','Arial Narrow',sans-serif" font-weight="800" font-size="24" fill="${stripe}">${label}</text>`
    : `<path d="M37 57 L39 44 L44.5 50 L50 40 L55.5 50 L61 44 L63 57 Z" fill="${stripe}"/>`}
  <circle cx="50" cy="50" r="48" fill="url(#${id})"/>
</svg>`;
  };

  /* ---------- Cartas de baralho ---------- */
  const PIPS = { // posições dos naipes no centro (x%, y%)
    A: [[50, 50]],
    2: [[50, 20], [50, 80]],
    3: [[50, 20], [50, 50], [50, 80]],
    4: [[30, 20], [70, 20], [30, 80], [70, 80]],
    5: [[30, 20], [70, 20], [50, 50], [30, 80], [70, 80]],
    6: [[30, 20], [70, 20], [30, 50], [70, 50], [30, 80], [70, 80]],
    7: [[30, 20], [70, 20], [50, 35], [30, 50], [70, 50], [30, 80], [70, 80]],
    8: [[30, 20], [70, 20], [50, 35], [30, 50], [70, 50], [50, 65], [30, 80], [70, 80]],
    9: [[30, 20], [70, 20], [30, 40], [70, 40], [50, 50], [30, 60], [70, 60], [30, 80], [70, 80]],
    10: [[30, 20], [70, 20], [50, 32], [30, 42], [70, 42], [30, 58], [70, 58], [50, 68], [30, 80], [70, 80]],
  };
  MM.card = (rank = "A", s = "s", w = 140) => {
    const red = RED[s];
    const col = red ? MM.colors.ruby : "#141414";
    const h = w * 1.4;
    const id = "cd" + rank + s + Math.random().toString(36).slice(2, 6);
    let center = "";
    if (rank === "A") {
      center = `<g transform="translate(25 40) scale(.5)"><path d="${SUIT[s]}" fill="${col}"/></g>
      <circle cx="50" cy="70" r="30" fill="none" stroke="${MM.colors.gold}" stroke-width=".7" stroke-dasharray="1.5 2"/>`;
    } else if (["K", "Q", "J"].includes(rank)) {
      // Figura estilizada: moldura dourada, monograma grande e naipe — leitura imediata, sem copiar baralhos existentes
      center = `
      <rect x="17" y="24" width="66" height="92" rx="5" fill="${red ? "#fff3f1" : "#f3f6f4"}" stroke="${MM.colors.gold}" stroke-width="1.6"/>
      <rect x="20.5" y="27.5" width="59" height="85" rx="3.5" fill="none" stroke="${MM.colors.gold}" stroke-width=".6"/>
      <path d="M33 54 L35 40 L42 47 L50 35 L58 47 L65 40 L67 54 Z" fill="url(#${id}g)" stroke="#6b4a14" stroke-width=".6"/>
      <text x="50" y="92" text-anchor="middle" font-family="'Bodoni Moda','Didot',Georgia,serif" font-weight="700" font-size="38" fill="${col}">${rank}</text>
      <g transform="translate(43 97) scale(.14)"><path d="${SUIT[s]}" fill="${col}"/></g>`;
    } else {
      center = (PIPS[rank] || PIPS[10]).map(([x, y], i) =>
        `<g transform="translate(${x - 7} ${y * 1.4 - 7}) ${y > 50 ? `rotate(180 7 7)` : ""} scale(.14)"><path d="${SUIT[s]}" fill="${col}"/></g>`).join("");
    }
    const corner = (rot) => `<g ${rot ? 'transform="rotate(180 50 70)"' : ""}>
      <text x="9" y="19" font-family="'Bodoni Moda','Didot',Georgia,serif" font-weight="700" font-size="15" fill="${col}" text-anchor="middle">${rank}</text>
      <g transform="translate(4.2 23) scale(.095)"><path d="${SUIT[s]}" fill="${col}"/></g></g>`;
    return `
<svg width="${w}" height="${h}" viewBox="0 0 100 140" aria-hidden="true">
  <defs>
    <linearGradient id="${id}g" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#fff1c2"/><stop offset=".5" stop-color="#e2b85c"/><stop offset="1" stop-color="#8a5f1c"/></linearGradient>
    <linearGradient id="${id}s" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#ece6d6"/></linearGradient>
  </defs>
  <rect x=".8" y=".8" width="98.4" height="138.4" rx="7" fill="url(#${id}s)" stroke="#cfc6b0" stroke-width="1.2"/>
  ${center}${corner(false)}${corner(true)}
</svg>`;
  };
  MM.cardBack = (w = 140) => `
<svg width="${w}" height="${w * 1.4}" viewBox="0 0 100 140" aria-hidden="true">
  <defs>
    <pattern id="cbp" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <rect width="8" height="8" fill="#0b4a30"/><rect width="4" height="8" fill="#0e5a3a"/>
    </pattern>
    <linearGradient id="cbg" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#fff1c2"/><stop offset=".5" stop-color="#e2b85c"/><stop offset="1" stop-color="#8a5f1c"/></linearGradient>
  </defs>
  <rect x=".8" y=".8" width="98.4" height="138.4" rx="7" fill="#f4efe3" stroke="#cfc6b0" stroke-width="1.2"/>
  <rect x="6" y="6" width="88" height="128" rx="4.5" fill="url(#cbp)" stroke="url(#cbg)" stroke-width="1.6"/>
  <rect x="10" y="10" width="80" height="120" rx="3" fill="none" stroke="url(#cbg)" stroke-width=".6"/>
  <g transform="translate(26 46) scale(.75)">${MM.logoMark(64).replace(/<svg[^>]*>|<\/svg>/g, "").replace(/id="lg/g, 'id="cblg').replace(/url\(#lg/g, "url(#cblg")}</g>
</svg>`;

  /* ---------- Ícones de linha (24x24, stroke currentColor) ---------- */
  const IC = {
    link: '<path d="M10 14a4.5 4.5 0 0 0 6.4 0l3.2-3.2a4.5 4.5 0 0 0-6.4-6.4l-1.1 1.1"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3.2 3.2a4.5 4.5 0 0 0 6.4 6.4l1.1-1.1"/>',
    chat: '<path d="M4 18.5V6.8A2.8 2.8 0 0 1 6.8 4h10.4A2.8 2.8 0 0 1 20 6.8v6.4a2.8 2.8 0 0 1-2.8 2.8H8.2z"/><path d="M8.5 9h7M8.5 12h4.5"/>',
    browser: '<rect x="3" y="4.5" width="18" height="15" rx="2.5"/><path d="M3 9h18"/><circle cx="6.3" cy="6.8" r=".6"/><circle cx="8.6" cy="6.8" r=".6"/><path d="M9 14.5l2 2 4-4.5"/>',
    timer: '<circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.6 1.8M10 2.8h4M18.6 6.6l1.3-1.3"/>',
    chips: '<ellipse cx="12" cy="7" rx="7.5" ry="3"/><path d="M4.5 7v4c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3V7"/><path d="M4.5 11v4c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3v-4"/>',
    crown: '<path d="M4 17.5L5.5 7l4.3 4.4L12 5l2.2 6.4L18.5 7 20 17.5z"/><path d="M4.5 20.5h15"/>',
    phone: '<rect x="6.5" y="2.8" width="11" height="18.4" rx="2.6"/><path d="M10.5 18h3"/>',
    shield: '<path d="M12 3l7.5 3v5.6c0 4.6-3.2 8-7.5 9.4-4.3-1.4-7.5-4.8-7.5-9.4V6z"/><path d="M8.8 12.2l2.2 2.2 4.4-4.6"/>',
    users: '<circle cx="9" cy="8.5" r="3.3"/><path d="M3 19.5c.6-3.3 3-5.3 6-5.3s5.4 2 6 5.3"/><circle cx="17" cy="9.5" r="2.6"/><path d="M16.2 14.3c2.5.2 4.2 2 4.8 4.7"/>',
    knight: '<path d="M7 20.5h11M8.5 20.5c0-3 1-5 3-6.5-2 .3-3.6-.2-4.7-1.2L9 9.5c.4-2.5 2-4.5 4.7-5.2l.6-1.6 1.3 1.9c2.6 1.5 3.4 4.6 3.4 8.4v7.5"/><circle cx="12.3" cy="8.2" r=".7"/>',
    spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M18.4 5.6l-2.8 2.8M8.4 15.6l-2.8 2.8"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H4.5c0 3 1.5 4.5 3.7 4.8M16 6h3.5c0 3-1.5 4.5-3.7 4.8M12 13v3.5M8.5 20h7l-.8-3.5H9.3z"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
  };
  MM.iconNames = Object.keys(IC);
  MM.icon = (n, size = 24, sw = 1.7) =>
    `<svg class="ic" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n] || ""}</svg>`;

  /* ---------- Textura de feltro (SVG ruído) ---------- */
  MM.feltTexture = (w = 400, h = 400) => `
<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
  <filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="3" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .55 0"/></filter>
  <rect width="100%" height="100%" filter="url(#n)" opacity=".5"/>
</svg>`;
})(typeof window !== "undefined" ? window : globalThis);

/* ---------- Peças de xadrez Staunton (marfim/ébano/ouro) ---------- */
(function (global) { const MM = global.MM;
// Mesa Mestre — peças Staunton desenhadas em volume (SVG), marfim e ébano, com detalhes em ouro.
// Gera uma folha de símbolos <symbol id="pc-wK"> ... usada por <use href="#pc-wK">.
// Coordenadas: viewBox 0 0 100 150, chão em y≈142, eixo central em x=50.

const BASE = [[142, 33], [137, 34], [133, 32.5], [130, 29.5], [127, 29], [124, 26.5]];

// Catmull-Rom → Bézier para um contorno suave
function suave(pts) {
  let d = "";
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(2)} ${c1[1].toFixed(2)} ${c2[0].toFixed(2)} ${c2[1].toFixed(2)} ${p2[0].toFixed(2)} ${p2[1].toFixed(2)}`;
  }
  return d;
}
// Contorno de "torno": perfil [y, meia-largura] de baixo para cima + coroa opcional (polilinha da esquerda p/ direita)
function torno(perfil, topo = []) {
  const esq = perfil.map(([y, w]) => [50 - w, y]);
  const dir = perfil.slice().reverse().map(([y, w]) => [50 + w, y]);
  let d = `M${esq[0][0]} ${esq[0][1]}` + suave(esq);
  for (const [x, y] of topo) d += ` L${x} ${y}`;
  d += ` L${dir[0][0]} ${dir[0][1]}` + suave(dir) + " Z";
  return d;
}
const circ = (cx, cy, r) => `M${cx - r} ${cy} a${r} ${r} 0 1 0 ${2 * r} 0 a${r} ${r} 0 1 0 ${-2 * r} 0 Z`;

// Formas: corpo (partes com o material da peça), ouro (detalhes dourados), anéis (frisos), extras
const FORMAS = {
  P: {
    corpo: [torno([...BASE, [120, 22], [116, 19], [110, 15], [102, 11.5], [95, 9.5], [91, 10.5], [88.5, 15.5], [85.5, 16.5], [83, 12], [80, 8.5]]), circ(50, 64, 17.5)],
    esfera: [50, 64, 17.5], aneis: [[87, 16]],
  },
  R: {
    corpo: [torno([...BASE, [120, 25], [115, 22], [106, 20], [92, 18.5], [80, 18], [74, 20], [70, 25], [66, 27], [58, 27], [48, 27], [40, 27.5]],
      [[22.5, 31], [33, 31], [33, 39], [44, 39], [44, 31], [56, 31], [56, 39], [67, 39], [67, 31], [77.5, 31]])],
    aneis: [[70, 25], [59, 27]],
  },
  N: {
    corpo: [torno([...BASE, [120, 24], [116, 22.5], [112, 22]], []),
      "M32 113 C27 98 36 86 45 79 C38 81 31 80 25 78 C19 76 16 70 20 63 L36 41 C40 35 44 31 49 29 L51 18 L57 27 L62 19 L65 30 C78 39 83 62 77 84 C75 95 73 105 73 113 Z"],
    olho: true, aneis: [],
  },
  B: {
    corpo: [torno([...BASE, [120, 22], [115, 18], [106, 14], [96, 11], [90, 12], [87, 18], [84.5, 19], [82, 13], [79, 10], [75, 13.5], [69, 17], [61, 18], [53, 16], [46, 12], [40, 7], [36, 3]], [[47, 34.5], [50, 33], [53, 34.5]]), circ(50, 27, 5.5)],
    esfera: [50, 27, 5.5], fenda: true, aneis: [[85, 19]],
  },
  Q: {
    corpo: [torno([...BASE, [120, 24], [115, 20], [106, 16], [96, 13], [86, 12], [80, 13], [77, 18], [74.5, 20], [72, 14], [67, 15], [59, 18], [51, 22], [45, 26]],
      [[27, 31], [36, 41], [43, 28], [50, 39], [57, 28], [64, 41], [73, 31]])],
    ouro: [circ(27, 29, 3.6), circ(43, 26, 3.6), circ(57, 26, 3.6), circ(73, 29, 3.6), circ(50, 31, 5.2)],
    aneis: [[77, 18], [47, 25]],
  },
  K: {
    corpo: [torno([...BASE, [120, 24], [115, 21], [106, 17], [96, 14], [86, 13], [80, 14], [77, 19], [74.5, 21], [72, 15], [67, 15], [59, 17], [53, 20], [48, 22]],
      [[29, 40], [33, 35], [41, 31.5], [50, 30.5], [59, 31.5], [67, 35], [71, 40]])],
    ouro: ["M46.5 31 L46.5 20 L39 20 L39 13 L46.5 13 L46.5 5 L53.5 5 L53.5 13 L61 13 L61 20 L53.5 20 L53.5 31 Z"],
    aneis: [[77, 19], [49, 22]],
  },
};

const MAT = {
  w: { grad: "gIv", esf: "rIv", traco: "#4b3922", anel: "rgba(255,255,255,.55)", sombraAnel: "rgba(80,55,25,.45)", fenda: "#5a4226" },
  b: { grad: "gEb", esf: "rEb", traco: "#000", anel: "rgba(255,235,210,.28)", sombraAnel: "rgba(0,0,0,.7)", fenda: "#000" },
};

function folhaDePecas() {
  let defs = `
  <linearGradient id="gIv" x1="0" x2="1" y1="0" y2="0">
    <stop offset="0" stop-color="#8c7352"/><stop offset=".16" stop-color="#d9c8a6"/><stop offset=".36" stop-color="#fffbf1"/>
    <stop offset=".55" stop-color="#f1e5cb"/><stop offset=".82" stop-color="#c4ab84"/><stop offset="1" stop-color="#7d6544"/></linearGradient>
  <linearGradient id="gEb" x1="0" x2="1" y1="0" y2="0">
    <stop offset="0" stop-color="#040303"/><stop offset=".2" stop-color="#2a201b"/><stop offset=".37" stop-color="#6e5a4c"/>
    <stop offset=".5" stop-color="#3a2d26"/><stop offset=".8" stop-color="#140f0c"/><stop offset="1" stop-color="#020101"/></linearGradient>
  <radialGradient id="rIv" cx=".38" cy=".32" r=".75"><stop offset="0" stop-color="#fffdf7"/><stop offset=".45" stop-color="#ecdcbc"/><stop offset="1" stop-color="#8a7050"/></radialGradient>
  <radialGradient id="rEb" cx=".38" cy=".32" r=".75"><stop offset="0" stop-color="#8a7464"/><stop offset=".35" stop-color="#3a2d26"/><stop offset="1" stop-color="#030202"/></radialGradient>
  <linearGradient id="gAu" x1="0" x2="1" y1="0" y2="1">
    <stop offset="0" stop-color="#fff1b8"/><stop offset=".35" stop-color="#e7c464"/><stop offset=".7" stop-color="#b8862b"/><stop offset="1" stop-color="#7a5414"/></linearGradient>
  <linearGradient id="gSombraV" x1="0" x2="0" y1="0" y2="1">
    <stop offset="0" stop-color="#fff" stop-opacity=".18"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".28"/></linearGradient>
  <linearGradient id="gBrilho" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>`;
  let simbolos = "";
  for (const [t, f] of Object.entries(FORMAS)) {
    const todas = [...f.corpo].join(" ");
    defs += `<clipPath id="clip-${t}"><path d="${todas}"/></clipPath>`;
    for (const c of ["w", "b"]) {
      const m = MAT[c];
      let s = `<symbol id="pc-${c}${t}" viewBox="0 0 100 150">`;
      // corpo principal
      s += `<path d="${f.corpo[0]}" fill="url(#${m.grad})" stroke="${m.traco}" stroke-width="1.1" stroke-linejoin="round"/>`;
      for (const p of f.corpo.slice(1)) {
        const usarEsfera = f.esfera && p === circ(...f.esfera);
        s += `<path d="${p}" fill="url(#${usarEsfera ? m.esf : m.grad})" stroke="${m.traco}" stroke-width="1.1" stroke-linejoin="round"/>`;
      }
      // luz: sombra vertical + reflexo especular, recortados na silhueta
      s += `<g clip-path="url(#clip-${t})"><rect x="0" y="0" width="100" height="150" fill="url(#gSombraV)"/>`;
      s += `<rect x="33" y="0" width="9" height="150" fill="url(#gBrilho)" opacity="${c === "w" ? ".55" : ".35"}"/></g>`;
      // topo da base (visto de cima) + friso de ouro
      s += `<ellipse cx="50" cy="124.5" rx="26" ry="4" fill="none" stroke="${m.anel}" stroke-width="1.4"/>`;
      s += `<path d="M20.7 129.6 Q50 138 79.3 129.6" fill="none" stroke="url(#gAu)" stroke-width="2.8" stroke-linecap="round"/>`;
      for (const [y, w] of f.aneis) {
        s += `<path d="M${50 - w} ${y} Q50 ${y + w * 0.32} ${50 + w} ${y}" fill="none" stroke="${m.sombraAnel}" stroke-width="1.6"/>`;
        s += `<path d="M${50 - w + 2} ${y - 1.4} Q50 ${y + w * 0.3 - 1.4} ${50 + w - 2} ${y - 1.4}" fill="none" stroke="${m.anel}" stroke-width="1"/>`;
      }
      if (f.fenda) s += `<path d="M44 49 L57 62" stroke="${m.fenda}" stroke-width="2.6" stroke-linecap="round"/><path d="M45 47 L58 60" stroke="${m.anel}" stroke-width=".9" stroke-linecap="round"/>`;
      if (f.olho) {
        s += `<ellipse cx="42" cy="44" rx="3.6" ry="2.6" fill="${c === "w" ? "#3a2a18" : "#d8b25a"}" transform="rotate(-25 42 44)"/>`;
        s += `<circle cx="24.5" cy="67" r="1.9" fill="${m.fenda}"/>`;
        s += `<path d="M64 33 C72 44 75 60 71 80" fill="none" stroke="${m.sombraAnel}" stroke-width="1.6"/>`;
        s += `<path d="M60 38 C66 48 68 62 65 78" fill="none" stroke="${m.anel}" stroke-width="1"/>`;
        s += `<path d="M27 77 C33 79 39 79 45 79" fill="none" stroke="${m.sombraAnel}" stroke-width="1.2"/>`;
      }
      for (const p of f.ouro || []) s += `<path d="${p}" fill="url(#gAu)" stroke="#5c3d0c" stroke-width=".9" stroke-linejoin="round"/>`;
      s += `</symbol>`;
      simbolos += s;
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${defs}</defs>${simbolos}</svg>`;
}

const svgPeca = (cor, tipo, extra = "") =>
  `<svg viewBox="0 0 100 150" ${extra}><use href="#pc-${cor}${tipo.toUpperCase()}"/></svg>`;
MM.pieceSheet = folhaDePecas; MM.piece = svgPeca;
})(typeof window !== "undefined" ? window : globalThis);
