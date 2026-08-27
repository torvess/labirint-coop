const test = require('node:test');
const assert = require('node:assert/strict');
const { MAZE_HEIGHT, MAZE_WIDTH, generateMaze, isWalkable, movePlayer } = require('../game-state');

test('generates the same maze for the same seed', () => {
  assert.deepEqual(generateMaze('SALA1'), generateMaze('SALA1'));
});

test('keeps borders closed and spawn points open', () => {
  const maze = generateMaze('BORDAS');
  assert.equal(maze.length, MAZE_HEIGHT);
  assert.equal(maze[0].length, MAZE_WIDTH);
  assert.ok(maze[0].every((cell) => cell === 1));
  assert.ok(maze[MAZE_HEIGHT - 1].every((cell) => cell === 1));
  assert.equal(maze[1][1], 0);
  assert.equal(maze[MAZE_HEIGHT - 2][MAZE_WIDTH - 2], 0);
});

test('prevents players from walking through walls', () => {
  const maze = Array.from({ length: 5 }, () => Array(5).fill(1));
  maze[1][1] = 0;
  const player = { x: 1.5, y: 1.5 };
  movePlayer(player, { x: -1, y: 0 }, maze, 0.05);
  movePlayer(player, { x: -1, y: 0 }, maze, 0.05);
  assert.ok(isWalkable(maze, player.x, player.y));
  assert.ok(player.x > 1.28);
});
