# Entre Luzes — Labirinto Co-op

Jogo web cooperativo para exatamente duas pessoas. Cada dupla compartilha uma sala, explora o mesmo labirinto em tempo real e precisa chegar junta ao portal central. A lanterna limita o campo de visão e o outro jogador só aparece quando está próximo.

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https%3A%2F%2Fgithub.com%2Ftorvess%2Flabirint-coop)

## Rodar localmente

Requer Node.js 20 ou mais recente.

```bash
npm install
npm start
```

Abra `http://localhost:3000`. Use o botão **Copiar convite** e abra o link em outro navegador ou janela anônima para testar a dupla.

## Controles

- Teclado: `WASD` ou setas.
- Celular/tablet: direcional exibido abaixo do jogo.
- Objetivo: os dois jogadores devem permanecer juntos sobre o portal dourado.

## Arquitetura

- `server.js`: Express, Socket.io, salas e loop autoritativo a 30 Hz.
- `game-state.js`: geração determinística do labirinto, colisões e reinício de rodadas.
- `public/`: interface em HTML/CSS e renderização Canvas em JavaScript puro.
- `render.yaml`: Blueprint pronto para um Web Service no Render.

## Deploy no Render

1. Envie este repositório para o GitHub ou GitLab.
2. No painel do Render, escolha **New > Blueprint**.
3. Conecte o repositório e confirme o arquivo `render.yaml`.
4. Aplique o Blueprint. O Render executará `npm ci` e `npm start`.

O servidor usa `process.env.PORT`, escuta em `0.0.0.0` e inclui o endpoint `/healthz`, portanto não requer configuração manual adicional. Socket.io usa a mesma origem HTTP/HTTPS do site.

## Verificação

```bash
npm test
```
