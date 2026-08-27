# PRD (Product Requirements Document) - Labirinto Co-op com Lanternas

## 1. Visão Geral do Produto
O **Labirinto Co-op com Lanternas** é um jogo web multijogador em tempo real para exatamente dois participantes. O objetivo principal é proporcionar uma experiência interativa e cooperativa, ideal para ser jogada enquanto os usuários conversam por uma chamada de vídeo.

## 2. Requisitos Funcionais
* **Conexão Simultânea:** Suporte para exatamente dois jogadores conectados via WebSockets (Socket.io).
* **Movimentação Sincronizada:** Os jogadores controlam seus avatares utilizando as teclas direcionais (WASD ou Setas) e as posições devem ser atualizadas na tela de ambos em tempo real.
* **Efeito de Visibilidade (Lanterna):** O canvas deve renderizar um fundo totalmente escuro, aplicando um gradiente circular transparente (efeito de luz/lanterna) centrado na posição de cada jogador, revelando partes do mapa e o outro jogador apenas quando estiverem próximos.
* **Estado de Conexão:** Exibir na tela se o segundo jogador já se conectou ou se está aguardando.

## 3. Requisitos Não-Funcionais
* **Tecnologias Utilizadas:** Node.js, Express, Socket.io, HTML5 Canvas, CSS3 e JavaScript puro.
* **Hospedagem:** Compatível com plataformas de hospedagem gratuita como Render ou Glitch.
* **Responsividade / Interface:** Layout limpo, centralizado na tela, com tema escuro (dark mode).

## 4. Arquitetura e Estrutura de Arquivos
```text
meu-jogo-labirinto/
├── package.json
├── server.js
└── public/
    ├── index.html
    ├── style.css
    └── game.js
```
