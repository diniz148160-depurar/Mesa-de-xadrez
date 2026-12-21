// Mesa Mestre — marca (logo) e efeitos de ambiente compartilhados pelo xadrez.
export function logoMark(size = 40) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true">
  <defs>
    <linearGradient id="mmG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff1c2"/><stop offset=".45" stop-color="#e2b85c"/><stop offset="1" stop-color="#8a5f1c"/></linearGradient>
    <radialGradient id="mmF" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#14603f"/><stop offset="1" stop-color="#041a10"/></radialGradient>
  </defs>
  <circle cx="32" cy="32" r="30" fill="url(#mmF)" stroke="url(#mmG)" stroke-width="3"/>
  <g stroke="url(#mmG)" stroke-width="3.4" stroke-linecap="round">${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<line x1="32" y1="4.5" x2="32" y2="9.5" transform="rotate(${a} 32 32)"/>`).join("")}</g>
  <circle cx="32" cy="32" r="19" fill="none" stroke="#2ee59d" stroke-opacity=".55" stroke-width="1" stroke-dasharray="2 3"/>
  <path d="M19 38 L21 24 L27 31 L32 20 L37 31 L43 24 L45 38 Z" fill="url(#mmG)" stroke="#5c3d0c" stroke-width=".8" stroke-linejoin="round"/>
  <rect x="19" y="39.5" width="26" height="4" rx="1.5" fill="url(#mmG)"/>
  <circle cx="32" cy="19" r="2" fill="#2ee59d"/>
</svg>`;
}

// Poeira dourada no fundo (canvas fixo). Para quando o movimento reduzido está ligado.
export function poeira(canvas) {
  const rm = matchMedia("(prefers-reduced-motion: reduce)");
  const ctx = canvas.getContext("2d");
  const n = innerWidth < 700 ? 34 : 70;
  const m = Array.from({ length: n }, () => ({ x: Math.random(), y: Math.random(), r: Math.random() * 1.6 + 0.4, s: Math.random() * 0.25 + 0.05, a: Math.random() * 0.5 + 0.15, ph: Math.random() * 6.28 }));
  let dpr = 1;
  const tam = () => { dpr = Math.min(2, devicePixelRatio || 1); canvas.width = innerWidth * dpr; canvas.height = innerHeight * dpr; };
  tam(); addEventListener("resize", tam);
  const passo = (t) => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (!rm.matches && !document.hidden) for (const p of m) {
      p.y -= p.s * 0.0008; p.x += Math.sin(t / 2400 + p.ph) * 0.0002; if (p.y < -0.02) p.y = 1.02;
      ctx.globalAlpha = p.a * (0.6 + Math.sin(t / 600 + p.ph) * 0.4);
      ctx.fillStyle = p.r > 1.4 ? "#2ee59d" : "#e2b85c";
      ctx.beginPath(); ctx.arc(p.x * canvas.width, p.y * canvas.height, p.r * dpr, 0, 6.28); ctx.fill();
    }
    requestAnimationFrame(passo);
  };
  requestAnimationFrame(passo);
}

// Explosão de confete dourado/menta (vitória)
export function confete(canvas) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const ctx = canvas.getContext("2d"), dpr = Math.min(2, devicePixelRatio || 1);
  canvas.width = innerWidth * dpr; canvas.height = innerHeight * dpr;
  const cores = ["#2ee59d", "#e2b85c", "#fff1c2", "#e0464f", "#f4efe3"];
  let ps = Array.from({ length: 140 }, () => ({ x: canvas.width / 2, y: canvas.height * 0.45, vx: (Math.random() - 0.5) * 22 * dpr, vy: (-Math.random() * 18 - 6) * dpr, r: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.4, w: (6 + Math.random() * 6) * dpr, c: cores[(Math.random() * cores.length) | 0], vida: 1 }));
  const passo = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ps = ps.filter((p) => p.vida > 0);
    for (const p of ps) {
      p.x += p.vx; p.y += p.vy; p.vy += 0.55 * dpr; p.vx *= 0.99; p.r += p.vr; p.vida -= 0.009;
      ctx.save(); ctx.globalAlpha = Math.min(1, p.vida * 1.5); ctx.translate(p.x, p.y); ctx.rotate(p.r);
      ctx.fillStyle = p.c; ctx.fillRect(-p.w / 2, -p.w / 4, p.w, p.w / 2); ctx.restore();
    }
    if (ps.length) requestAnimationFrame(passo); else ctx.clearRect(0, 0, canvas.width, canvas.height);
  };
  requestAnimationFrame(passo);
}
