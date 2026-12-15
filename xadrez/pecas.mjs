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

export function folhaDePecas() {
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

export const svgPeca = (cor, tipo, extra = "") =>
  `<svg viewBox="0 0 100 150" ${extra}><use href="#pc-${cor}${tipo.toUpperCase()}"/></svg>`;
