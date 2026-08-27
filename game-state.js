const MAZE_WIDTH = 25;
const MAZE_HEIGHT = 17;
const PLAYER_RADIUS = 0.28;
const PLAYER_SPEED = 3.35;

function hashSeed(value) {
  let hash = 2166136261;
  for (const character of value) {
    hash ^= character.charCodeAt(0);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function seededRandom(seed) {
  let state = seed || 1;
  return () => {
    state += 0x6d2b79f5;
    let number = state;
    number = Math.imul(number ^ (number >>> 15), number | 1);
    number ^= number + Math.imul(number ^ (number >>> 7), number | 61);
    return ((number ^ (number >>> 14)) >>> 0) / 4294967296;
  };
}

function generateMaze(seed) {
  const random = seededRandom(hashSeed(String(seed)));
  const grid = Array.from({ length: MAZE_HEIGHT }, () => Array(MAZE_WIDTH).fill(1));
  const stack = [[1, 1]];
  grid[1][1] = 0;

  while (stack.length) {
    const [x, y] = stack[stack.length - 1];
    const directions = [
      [2, 0],
      [-2, 0],
      [0, 2],
      [0, -2]
    ].filter(([dx, dy]) => {
      const nextX = x + dx;
      const nextY = y + dy;
      return nextX > 0 && nextX < MAZE_WIDTH - 1 && nextY > 0 && nextY < MAZE_HEIGHT - 1 && grid[nextY][nextX] === 1;
    });

    if (!directions.length) {
      stack.pop();
      continue;
    }

    const [dx, dy] = directions[Math.floor(random() * directions.length)];
    grid[y + dy / 2][x + dx / 2] = 0;
    grid[y + dy][x + dx] = 0;
    stack.push([x + dx, y + dy]);
  }

  // Algumas passagens extras deixam o labirinto menos linear sem quebrar as bordas.
  for (let y = 2; y < MAZE_HEIGHT - 2; y += 2) {
    for (let x = 2; x < MAZE_WIDTH - 2; x += 2) {
      if (random() < 0.12) grid[y][x] = 0;
    }
  }

  return grid;
}

function isWalkable(maze, x, y, radius = PLAYER_RADIUS) {
  const samples = [
    [x - radius, y - radius],
    [x + radius, y - radius],
    [x - radius, y + radius],
    [x + radius, y + radius]
  ];

  return samples.every(([sampleX, sampleY]) => {
    const cellX = Math.floor(sampleX);
    const cellY = Math.floor(sampleY);
    return maze[cellY]?.[cellX] === 0;
  });
}

function movePlayer(player, input, maze, deltaSeconds) {
  let xAxis = Math.max(-1, Math.min(1, Number(input?.x) || 0));
  let yAxis = Math.max(-1, Math.min(1, Number(input?.y) || 0));
  const magnitude = Math.hypot(xAxis, yAxis);
  if (magnitude > 1) {
    xAxis /= magnitude;
    yAxis /= magnitude;
  }

  const distance = PLAYER_SPEED * Math.min(deltaSeconds, 0.05);
  const nextX = player.x + xAxis * distance;
  const nextY = player.y + yAxis * distance;

  if (isWalkable(maze, nextX, player.y)) player.x = nextX;
  if (isWalkable(maze, player.x, nextY)) player.y = nextY;
}

function createRoom(code, round = 1) {
  const maze = generateMaze(`${code}:${round}`);
  return {
    code,
    round,
    maze,
    // Células ímpares são sempre abertas pelo algoritmo de geração.
    exit: { x: 13.5, y: 9.5 },
    players: new Map(),
    completed: false,
    resetAt: null
  };
}

function resetRoom(room) {
  room.round += 1;
  room.maze = generateMaze(`${room.code}:${room.round}`);
  room.completed = false;
  room.resetAt = null;
  const spawns = [
    { x: 1.5, y: 1.5 },
    { x: MAZE_WIDTH - 1.5, y: MAZE_HEIGHT - 1.5 }
  ];
  [...room.players.values()].forEach((player) => {
    Object.assign(player, spawns[player.number - 1]);
    player.input = { x: 0, y: 0 };
  });
}

module.exports = {
  MAZE_WIDTH,
  MAZE_HEIGHT,
  PLAYER_RADIUS,
  createRoom,
  generateMaze,
  isWalkable,
  movePlayer,
  resetRoom
};
