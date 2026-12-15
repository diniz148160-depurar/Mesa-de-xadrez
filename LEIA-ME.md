# Mesa Mestre — Módulo de Xadrez Online

Partida de xadrez entre dois amigos, com convite por link ou WhatsApp, relógio, empate, desistência e revanche.

Tabuleiro em 3D (perspectiva de mesa, madeira de bordo e nogueira, moldura com filete de ouro) ou Plano, à escolha do jogador. Peças deslizam ao mover, levitam ao serem tocadas, a capturada sai girando e o rei derrotado tomba no xeque-mate. Sons de madeira gerados no próprio aparelho.

## O que tem no pacote

| Arquivo | Para que serve |
|---|---|
| `xadrez/index.html` | Tela do jogo (celular e computador). Abre em `/xadrez/` |
| `xadrez/chess.mjs` | Regras do xadrez usadas pela tela (mostra os lances possíveis) |
| `xadrez/pecas.mjs` | Peças Staunton em marfim e ébano com detalhes em ouro, desenhadas em código (sem imagens para baixar) |
| `netlify/functions/xadrez.mjs` | Servidor do jogo em `/api/xadrez` |
| `netlify/functions/lib/chess.mjs` | Regras do xadrez usadas pelo servidor (ninguém consegue trapacear) |
| `netlify/functions/lib/xadrez-core.mjs` | Partidas, convite, relógio, empate e revanche |
| `dev/servidor-local.mjs` | Só para teste no computador (`node dev/servidor-local.mjs` e abrir http://localhost:8888/xadrez/) |

As regras completas foram validadas com o teste "perft", o mesmo usado por programas de xadrez profissionais: xeque, xeque-mate, roque, en passant, promoção, afogamento, material insuficiente, regra dos 50 lances e repetição tripla.

## Como entra no site do Mesa Mestre

1. Copie a pasta `xadrez/` para a pasta publicada do site (a mesma onde fica o `index.html` do poker).
2. Copie `netlify/functions/xadrez.mjs` e a pasta `netlify/functions/lib/` para a pasta `netlify/functions/` do projeto.
3. No `package.json` do projeto, adicione a dependência `"@netlify/blobs": ">=7.0.0"`. As partidas ficam salvas no Netlify Blobs, separadas do banco do poker. Por isso o poker não é afetado.
4. Na tela inicial do Mesa Mestre, adicione um botão "♞ Xadrez" com link para `/xadrez/`.
5. Publique. **Atenção:** o Netlify Drop (arrastar pasta) não publica a pasta `netlify/functions`. Por isso, use o agente do Netlify, o GitHub ou o Netlify CLI.

### Texto pronto para o agente do Netlify (quando os créditos renovarem)

> Integre o módulo de xadrez deste pacote ao projeto mesa-mestre-online sem alterar o poker: copie `xadrez/` para a pasta publicada, copie `netlify/functions/xadrez.mjs` e `netlify/functions/lib/` para `netlify/functions/`, adicione `@netlify/blobs` ao package.json e coloque na tela inicial um botão "♞ Xadrez" que leva a `/xadrez/`. Não mude nenhum outro arquivo. Depois publique e teste criar uma partida em /xadrez/.

## Como os jogadores usam

1. Abrem `/xadrez/`, digitam o nome, escolhem a cor e o tempo, e tocam em **Criar partida**.
2. Tocam em **Convidar pelo WhatsApp** (a mensagem já vai pronta com o link).
3. O amigo toca no link, digita o nome e entra. A partida começa sozinha nos dois aparelhos.
4. Para mover, basta tocar na peça e depois na casa marcada.

## Limites desta versão

- A identificação é feita pelo aparelho: quem limpar os dados do navegador perde o acesso à partida em andamento.
- Ainda não usa o cadastro (nome e celular) do poker, nem aparece no painel de administrador. Isso fica para a próxima etapa, depois de ver como o poker guarda os jogadores.
- Partidas antigas ficam guardadas no Netlify Blobs. Se o volume crescer, adicionamos uma limpeza automática.
