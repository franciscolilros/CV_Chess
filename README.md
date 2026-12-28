# Wanna play?

**[▶ Play the game now](https://wanna-play.franciscolilros.workers.dev/)**

An interactive chess portfolio in pixel art. It combines a playable game with a short introduction, project links, achievements, and a bilingual message book.

Built with TypeScript and Vite, using `chess.js`, Stockfish in a Web Worker, Canvas, and the Web Audio API.

## Stack

- Vite and TypeScript
- `chess.js` for legal moves and game state
- Stockfish 19 Lite in a Web Worker for bot moves and move feedback
- Canvas and CSS for the pixel art scene and interface
- Web Audio API for synthesized music and sound effects
- English and Spanish interface and dialogue

## Run locally

```sh
npm install
npm run dev
```

Create a production build with `npm run build`, then serve it locally with `npm run preview`.

## Structure

- `src/main.ts` connects UI events, menus, achievements, statistics, and the game.
- `src/chess.ts` wraps `chess.js`, handles player moves, and coordinates bot requests.
- `src/bot.worker.ts` communicates with the Stockfish worker and opening book.
- `src/scene.ts` draws the character, board, and transitions on Canvas.
- `src/dialogs.ts`, `src/message-book.ts`, and `src/i18n.ts` manage dialogue, discovery, and translations.
- `src/audio.ts`, `src/achievements.ts`, and `src/stats.ts` handle sound and locally saved progress.
- `public/engine/` contains the Stockfish browser build and its WebAssembly file.

Game progress, message discoveries, and achievements are stored in the browser's `localStorage`.
