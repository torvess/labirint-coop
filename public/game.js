const canvas = document.querySelector('#game');
const context = canvas.getContext('2d');
const canvasWrap = document.querySelector('#canvas-wrap');
const roomCodeElement = document.querySelector('#room-code');
const copyButton = document.querySelector('#copy-link');
const statusDot = document.querySelector('#status-dot');
const statusTitle = document.querySelector('#status-title');
const statusDetail = document.querySelector('#status-detail');
const roundLabel = document.querySelector('#round-label');
const toast = document.querySelector('#toast');
const victory = document.querySelector('#victory');
const countdown = document.querySelector('#countdown');

const COLORS = { 1: '#ff6b56', 2: '#57e3d2' };
const keys = new Set();
let gameState = null;
let playerId = null;
let roomCode = '';
let scale = 1;
let offsetX = 0;
let offsetY = 0;
let toastTimer;

function createRoomCode() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = crypto.getRandomValues(new Uint8Array(5));
  return [...bytes].map((byte) => alphabet[byte % alphabet.length]).join('');
}

const url = new URL(window.location.href);
roomCode = (url.searchParams.get('sala') || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
if (roomCode.length < 4) {
  roomCode = createRoomCode();
  url.searchParams.set('sala', roomCode);
  history.replaceState({}, '', url);
}
roomCodeElement.textContent = roomCode;

function showToast(message) {
  clearTimeout(toastTimer);
  toast.textContent = message;
  toast.classList.add('show');
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2400);
}

copyButton.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(window.location.href);
    copyButton.textContent = 'Link copiado!';
    setTimeout(() => { copyButton.textContent = 'Copiar convite'; }, 1800);
  } catch {
    showToast(`Compartilhe o código ${roomCode}`);
  }
});

const socket = io();
socket.on('connect', () => {
  statusDot.className = 'status-dot';
  statusTitle.textContent = 'Conectado';
  statusDetail.textContent = 'Entrando na sala...';
  socket.emit('join-room', roomCode, (response) => {
    if (!response?.ok) {
      statusDot.className = 'status-dot error';
      statusTitle.textContent = 'Sala indisponível';
      statusDetail.textContent = response?.error || 'Não foi possível entrar';
      showToast(statusDetail.textContent);
      return;
    }
    playerId = response.playerId;
    showToast(`Você é o jogador ${response.playerNumber}`);
  });
});

socket.on('disconnect', () => {
  playerId = null;
  statusDot.className = 'status-dot error';
  statusTitle.textContent = 'Reconectando...';
  statusDetail.textContent = 'A conexão foi interrompida';
});

socket.on('game-state', (state) => {
  gameState = state;
  const ready = state.players.length === 2;
  statusDot.className = `status-dot${ready ? ' ready' : ''}`;
  statusTitle.textContent = ready ? 'Dupla conectada' : 'Aguardando parceiro';
  statusDetail.textContent = ready ? 'Encontrem o portal juntos' : 'Copie o convite e envie para alguém';
  roundLabel.textContent = `LABIRINTO ${String(state.round).padStart(2, '0')}`;
  victory.hidden = !state.completed;
  if (state.completed && state.resetAt) countdown.textContent = Math.max(0, Math.ceil((state.resetAt - Date.now()) / 1000));
});

function currentInput() {
  return {
    x: Number(keys.has('arrowright') || keys.has('d') || keys.has('right')) - Number(keys.has('arrowleft') || keys.has('a') || keys.has('left')),
    y: Number(keys.has('arrowdown') || keys.has('s') || keys.has('down')) - Number(keys.has('arrowup') || keys.has('w') || keys.has('up'))
  };
}

function sendInput() {
  socket.emit('player-input', currentInput());
}

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (!['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd'].includes(key)) return;
  event.preventDefault();
  keys.add(key);
  sendInput();
});

window.addEventListener('keyup', (event) => {
  keys.delete(event.key.toLowerCase());
  sendInput();
});

window.addEventListener('blur', () => {
  keys.clear();
  sendInput();
});

document.querySelectorAll('.mobile-controls button').forEach((button) => {
  const direction = button.dataset.key;
  const press = (event) => {
    event.preventDefault();
    keys.add(direction);
    button.classList.add('active');
    button.setPointerCapture?.(event.pointerId);
    sendInput();
  };
  const release = (event) => {
    event.preventDefault();
    keys.delete(direction);
    button.classList.remove('active');
    sendInput();
  };
  button.addEventListener('pointerdown', press);
  button.addEventListener('pointerup', release);
  button.addEventListener('pointercancel', release);
});

function resizeCanvas() {
  const rectangle = canvasWrap.getBoundingClientRect();
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(rectangle.width * pixelRatio);
  canvas.height = Math.round(rectangle.height * pixelRatio);
  canvas.style.width = `${rectangle.width}px`;
  canvas.style.height = `${rectangle.height}px`;
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

  scale = Math.min(rectangle.width / 25, rectangle.height / 17);
  offsetX = (rectangle.width - 25 * scale) / 2;
  offsetY = (rectangle.height - 17 * scale) / 2;
}

new ResizeObserver(resizeCanvas).observe(canvasWrap);

function toScreenX(value) { return offsetX + value * scale; }
function toScreenY(value) { return offsetY + value * scale; }

function drawMaze(state) {
  context.fillStyle = '#111118';
  context.fillRect(offsetX, offsetY, 25 * scale, 17 * scale);

  for (let y = 0; y < state.maze.length; y += 1) {
    for (let x = 0; x < state.maze[y].length; x += 1) {
      if (state.maze[y][x] !== 1) continue;
      const gradient = context.createLinearGradient(toScreenX(x), toScreenY(y), toScreenX(x + 1), toScreenY(y + 1));
      gradient.addColorStop(0, '#30303a');
      gradient.addColorStop(1, '#1b1b22');
      context.fillStyle = gradient;
      context.fillRect(toScreenX(x), toScreenY(y), scale + 0.5, scale + 0.5);
      context.strokeStyle = 'rgba(255,255,255,.035)';
      context.strokeRect(toScreenX(x) + 0.5, toScreenY(y) + 0.5, scale - 1, scale - 1);
    }
  }
}

function drawPortal(exit, time) {
  const x = toScreenX(exit.x);
  const y = toScreenY(exit.y);
  const pulse = 1 + Math.sin(time / 400) * 0.12;
  context.save();
  context.translate(x, y);
  context.rotate(time / 2400);
  context.shadowColor = '#e9c873';
  context.shadowBlur = scale * 0.7;
  context.strokeStyle = '#e9c873';
  context.lineWidth = Math.max(1.5, scale * 0.07);
  context.strokeRect(-scale * 0.24 * pulse, -scale * 0.24 * pulse, scale * 0.48 * pulse, scale * 0.48 * pulse);
  context.restore();
}

function drawPlayer(player, isSelf, time) {
  const x = toScreenX(player.x);
  const y = toScreenY(player.y);
  const color = COLORS[player.number];
  context.save();
  context.shadowColor = color;
  context.shadowBlur = scale * (isSelf ? 0.55 : 0.35);
  context.fillStyle = color;
  context.beginPath();
  context.arc(x, y, scale * 0.22, 0, Math.PI * 2);
  context.fill();
  context.globalAlpha = 0.7 + Math.sin(time / 300 + player.number) * 0.2;
  context.strokeStyle = color;
  context.lineWidth = 1;
  context.beginPath();
  context.arc(x, y, scale * 0.32, 0, Math.PI * 2);
  context.stroke();
  context.restore();
}

function cutLight(x, y, radius, strength = 1) {
  const gradient = context.createRadialGradient(x, y, radius * 0.05, x, y, radius);
  gradient.addColorStop(0, `rgba(0,0,0,${strength})`);
  gradient.addColorStop(0.55, `rgba(0,0,0,${strength * 0.92})`);
  gradient.addColorStop(1, 'rgba(0,0,0,0)');
  context.fillStyle = gradient;
  context.beginPath();
  context.arc(x, y, radius, 0, Math.PI * 2);
  context.fill();
}

function render(time) {
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  context.clearRect(0, 0, width, height);
  context.fillStyle = '#020204';
  context.fillRect(0, 0, width, height);

  if (gameState) {
    drawMaze(gameState);
    drawPortal(gameState.exit, time);
    gameState.players.forEach((player) => drawPlayer(player, player.id === playerId, time));

    const self = gameState.players.find((player) => player.id === playerId);
    const partner = gameState.players.find((player) => player.id !== playerId);
    context.save();
    context.fillStyle = 'rgba(0,0,2,.985)';
    context.fillRect(0, 0, width, height);
    context.globalCompositeOperation = 'destination-out';
    if (self) {
      const lightRadius = Math.max(scale * 3.6, 90);
      cutLight(toScreenX(self.x), toScreenY(self.y), lightRadius);
      const distance = partner ? Math.hypot(self.x - partner.x, self.y - partner.y) : Infinity;
      if (partner && distance < 6.4) cutLight(toScreenX(partner.x), toScreenY(partner.y), lightRadius * 0.72, 0.72);
    }
    context.restore();

    // O próprio jogador permanece legível no centro da lanterna.
    if (self) drawPlayer(self, true, time);
  }
  requestAnimationFrame(render);
}

resizeCanvas();
requestAnimationFrame(render);
