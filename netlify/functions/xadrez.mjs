// Mesa Mestre — API do xadrez online (Netlify Function).
// Rotas: POST /api/xadrez/criar | GET /api/xadrez/:id | POST /api/xadrez/:id/(entrar|lance|desistir|empate|cancelar|revanche)
import { getStore } from "@netlify/blobs";
import { handle } from "./lib/xadrez-core.mjs";

export default async (req) => {
  try {
    return await handle(req, getStore({ name: "xadrez", consistency: "strong" }));
  } catch (e) {
    console.error("xadrez:", e);
    return new Response(JSON.stringify({ erro: "Erro no servidor do xadrez." }), {
      status: 500, headers: { "content-type": "application/json; charset=utf-8" },
    });
  }
};

export const config = { path: ["/api/xadrez", "/api/xadrez/*"] };
