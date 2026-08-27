# Between Lights — Co-op Maze

A cooperative web game for exactly two people. Each pair shares a room, explores the same maze in real time, and must reach the central portal together. Flashlights limit the field of view, and both players' lights stay visible so the pair can find each other.

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https%3A%2F%2Fgithub.com%2Ftorvess%2Flabirint-coop)

## Run locally

Requires Node.js 20 or newer.

```bash
npm install
npm start
```

Open `http://localhost:3000`. Use **Copy invite** and open the link in another browser or private window to test the two-player experience.

## Controls

- Keyboard: `WASD` or arrow keys.
- Phone/tablet: the directional pad displayed below the game.
- Goal: both players must stand together on the golden portal.

## Architecture

- `server.js`: Express, Socket.io, rooms, and a 30 Hz authoritative game loop.
- `game-state.js`: deterministic maze generation, collision detection, and round resets.
- `public/`: HTML/CSS interface and Canvas rendering in vanilla JavaScript.
- `render.yaml`: a ready-to-use Blueprint for a Render Web Service.

## Deploy to Render

1. Push this repository to GitHub or GitLab.
2. In the Render dashboard, choose **New > Blueprint**.
3. Connect the repository and confirm the `render.yaml` file.
4. Apply the Blueprint. Render will run `npm ci` and `npm start`.

The server reads `process.env.PORT`, listens on `0.0.0.0`, and provides `/healthz`, so no additional manual configuration is required. Socket.io uses the same HTTP/HTTPS origin as the website.

## Verification

```bash
npm test
```
