// Lantern Market — entry point. Wires canvas, input and the frame loop.
// ?shot=cover|play|found|win renders one staged real game state and
// freezes it, which is how the entry screenshots are taken.

import { Game, W, H } from './game.js';
import { render } from './render.js';

const canvas = document.getElementById('game');
// Taps are guesses: keep the browser from turning a quick second tap
// into a scroll, a double-tap zoom, or a text selection mid-round.
canvas.style.touchAction = 'none';
canvas.style.userSelect = 'none';
canvas.style.webkitUserSelect = 'none';
const ctx = canvas.getContext('2d');
const game = new Game();

const shot = new URLSearchParams(location.search).get('shot');
if (shot) {
  game.stage(shot);
  render(ctx, game);
  // a second frame once fonts settle, so screenshots are crisp
  requestAnimationFrame(() => render(ctx, game));
} else {
  let last = performance.now();
  const frame = (t) => {
    const dt = Math.min(0.05, (t - last) / 1000);
    last = t;
    game.update(dt);
    render(ctx, game);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);

  const toGame = (e) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * W,
      y: ((e.clientY - rect.top) / rect.height) * H,
    };
  };
  canvas.addEventListener('pointerdown', (e) => {
    const p = toGame(e);
    game.click(p.x, p.y);
  });
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space') e.preventDefault();
    // Holding a key down should count once, not as a stream of guesses.
    if (e.repeat) return;
    game.key(e.code);
  });
}
