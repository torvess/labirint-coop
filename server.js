const path = require('node:path');
const http = require('node:http');
const express = require('express');
const { Server } = require('socket.io');
const { createRoom, movePlayer, resetRoom } = require('./game-state');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: false },
  transports: ['websocket', 'polling']
});

const PORT = Number(process.env.PORT) || 3000;
const rooms = new Map();

app.disable('x-powered-by');
app.use(express.static(path.join(__dirname, 'public')));
app.get('/healthz', (_request, response) => response.json({ ok: true }));
app.use((_request, response) => response.sendFile(path.join(__dirname, 'public', 'index.html')));

function publicState(room) {
  return {
    roomCode: room.code,
    round: room.round,
    maze: room.maze,
    exit: room.exit,
    completed: room.completed,
    resetAt: room.resetAt,
    players: [...room.players.values()].map(({ id, number, x, y }) => ({ id, number, x, y }))
  };
}

function emitRoom(room) {
  io.to(room.code).emit('game-state', publicState(room));
}

io.on('connection', (socket) => {
  socket.on('join-room', (rawCode, acknowledge = () => {}) => {
    if (socket.data.roomCode) return acknowledge({ ok: false, error: 'Você já entrou em uma sala.' });

    const code = String(rawCode || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
    if (code.length < 4) return acknowledge({ ok: false, error: 'Código de sala inválido.' });

    let room = rooms.get(code);
    if (!room) {
      room = createRoom(code);
      rooms.set(code, room);
    }
    if (room.players.size >= 2) return acknowledge({ ok: false, error: 'Esta sala já tem dois jogadores.' });

    const takenNumbers = new Set([...room.players.values()].map((player) => player.number));
    const number = takenNumbers.has(1) ? 2 : 1;
    const spawn = number === 1 ? { x: 1.5, y: 1.5 } : { x: 23.5, y: 15.5 };
    room.players.set(socket.id, { id: socket.id, number, ...spawn, input: { x: 0, y: 0 } });
    socket.data.roomCode = code;
    socket.join(code);
    acknowledge({ ok: true, playerId: socket.id, playerNumber: number });
    emitRoom(room);
  });

  socket.on('player-input', (input) => {
    const room = rooms.get(socket.data.roomCode);
    const player = room?.players.get(socket.id);
    if (!player || room.completed) return;
    player.input = {
      x: Math.max(-1, Math.min(1, Number(input?.x) || 0)),
      y: Math.max(-1, Math.min(1, Number(input?.y) || 0))
    };
  });

  socket.on('disconnect', () => {
    const code = socket.data.roomCode;
    const room = rooms.get(code);
    if (!room) return;
    room.players.delete(socket.id);
    if (!room.players.size) rooms.delete(code);
    else emitRoom(room);
  });
});

let previousTick = Date.now();
setInterval(() => {
  const now = Date.now();
  const deltaSeconds = (now - previousTick) / 1000;
  previousTick = now;

  for (const room of rooms.values()) {
    if (room.completed && room.resetAt && now >= room.resetAt) resetRoom(room);

    if (!room.completed) {
      for (const player of room.players.values()) movePlayer(player, player.input, room.maze, deltaSeconds);

      if (room.players.size === 2) {
        const everyoneAtExit = [...room.players.values()].every((player) => Math.hypot(player.x - room.exit.x, player.y - room.exit.y) < 0.65);
        if (everyoneAtExit) {
          room.completed = true;
          room.resetAt = now + 5000;
          for (const player of room.players.values()) player.input = { x: 0, y: 0 };
        }
      }
    }
    emitRoom(room);
  }
}, 1000 / 30).unref();

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Labirinto Co-op disponível na porta ${PORT}`);
});

module.exports = { app, server };
