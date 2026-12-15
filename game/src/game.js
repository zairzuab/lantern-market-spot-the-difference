// Lantern Market — game state and rules.
// Three scenes, each shown twice: the original on the left, the altered
// copy on the right. Click either picture on a difference to ring it on
// both. Misclicks cost ten seconds. Hints are limited per level.

import { LEVELS, PANEL_W, PANEL_H } from './scenes.js';
import { sfx } from './audio.js';

export const W = 1280;
export const H = 800;
export const PANELS = [
  { x: 24, y: 168 },
  { x: 656, y: 168 },
];
export const MISS_PENALTY = 10;

export class Game {
  constructor() {
    this.screen = 'title'; // title | play | levelDone | win | timeUp
    this.levelIndex = 0;
    this.score = 0;
    this.totalFound = 0;
    this.misses = 0;
    this.combo = 0;
    this.message = '';
    this.messageUntil = 0;
    this.shakeUntil = 0;
    this.missMarks = []; // {panel, x, y, until}
    this.hintPulse = null; // {diff, until}
    this.sparkles = []; // {panel, x, y, born}
    this.now = 0;
    this.loadLevel(0);
  }

  get level() { return LEVELS[this.levelIndex]; }
  get remaining() { return this.level.diffs.length - this.found.size; }

  loadLevel(i) {
    this.levelIndex = i;
    this.found = new Set();
    this.hintsLeft = 3;
    this.timeLeft = this.level.time;
    this.combo = 0;
    this.missMarks = [];
    this.hintPulse = null;
    this.sparkles = [];
    this.levelStartedAt = this.now;
  }

  start() {
    this.score = 0;
    this.totalFound = 0;
    this.misses = 0;
    this.loadLevel(0);
    this.screen = 'play';
    this.say(`${this.level.name} — find ${this.level.diffs.length} differences!`);
  }

  say(text, seconds = 2.6) {
    this.message = text;
    this.messageUntil = this.now + seconds;
  }

  update(dt) {
    this.now += dt;
    if (this.screen !== 'play') return;
    this.timeLeft -= dt;
    if (this.timeLeft <= 10.05 && this.timeLeft + dt > 10.05) sfx.tick();
    if (this.timeLeft <= 0) {
      this.timeLeft = 0;
      this.screen = 'timeUp';
      sfx.gameOver();
    }
    this.missMarks = this.missMarks.filter((m) => m.until > this.now);
    this.sparkles = this.sparkles.filter((s) => this.now - s.born < 0.9);
  }

  panelAt(mx, my) {
    for (let i = 0; i < 2; i++) {
      const p = PANELS[i];
      if (mx >= p.x && mx < p.x + PANEL_W && my >= p.y && my < p.y + PANEL_H) {
        return { panel: i, x: mx - p.x, y: my - p.y };
      }
    }
    return null;
  }

  click(mx, my) {
    if (this.screen === 'title') { this.start(); sfx.click(); return; }
    if (this.screen === 'levelDone') { this.nextLevel(); return; }
    if (this.screen === 'win' || this.screen === 'timeUp') { this.start(); return; }
    const hit = this.panelAt(mx, my);
    if (!hit) return;
    const diffs = this.level.diffs;
    let best = -1, bestDist = Infinity;
    diffs.forEach((d, i) => {
      if (this.found.has(i)) return;
      const dist = Math.hypot(hit.x - d.x, hit.y - d.y);
      if (dist < d.r + 12 && dist < bestDist) { best = i; bestDist = dist; }
    });
    if (best >= 0) {
      this.found.add(best);
      this.totalFound++;
      this.combo++;
      const gained = 100 + Math.min(this.combo - 1, 5) * 20;
      this.score += gained;
      sfx.find(this.combo - 1);
      for (let p = 0; p < 2; p++) {
        this.sparkles.push({ panel: p, x: diffs[best].x, y: diffs[best].y, born: this.now });
      }
      this.say(`Found: ${diffs[best].label}  (+${gained})`);
      if (this.hintPulse && this.hintPulse.diff === best) this.hintPulse = null;
      if (this.remaining === 0) this.finishLevel();
    } else {
      this.misses++;
      this.combo = 0;
      this.timeLeft = Math.max(0, this.timeLeft - MISS_PENALTY);
      this.shakeUntil = this.now + 0.35;
      this.missMarks.push({ panel: hit.panel, x: hit.x, y: hit.y, until: this.now + 0.9 });
      sfx.miss();
      this.say(`Not a difference — minus ${MISS_PENALTY} seconds!`, 1.6);
      if (this.timeLeft <= 0) {
        this.screen = 'timeUp';
        sfx.gameOver();
      }
    }
  }

  finishLevel() {
    const bonus = Math.round(this.timeLeft) * 5;
    this.score += bonus;
    sfx.complete();
    if (this.levelIndex >= LEVELS.length - 1) {
      this.screen = 'win';
      this.say(`All scenes solved! Time bonus +${bonus}`, 6);
    } else {
      this.screen = 'levelDone';
      this.say(`${this.level.name} complete! Time bonus +${bonus}`, 6);
    }
  }

  nextLevel() {
    this.loadLevel(this.levelIndex + 1);
    this.screen = 'play';
    this.say(`${this.level.name} — find ${this.level.diffs.length} differences!`);
    sfx.click();
  }

  hint() {
    if (this.screen !== 'play' || this.hintsLeft <= 0) return;
    const open = this.level.diffs
      .map((d, i) => i)
      .filter((i) => !this.found.has(i));
    if (!open.length) return;
    this.hintsLeft--;
    this.score = Math.max(0, this.score - 50);
    const pick = open[Math.floor(Math.random() * open.length)];
    this.hintPulse = { diff: pick, until: this.now + 2.4 };
    sfx.hint();
    this.say('A lantern glows near something different… (−50)', 2);
  }

  key(code) {
    if (code === 'KeyH') this.hint();
    else if (code === 'KeyM') { sfx.toggleMute(); this.say(sfx.muted ? 'Sound off' : 'Sound on', 1.2); }
    else if (code === 'KeyR') this.start();
    else if (code === 'Space' || code === 'Enter') {
      if (this.screen !== 'play') this.click(W / 2, H / 2);
    }
  }

  // Staged states for screenshots: real game states, arranged.
  stage(shot) {
    this.now = 12;
    if (shot === 'cover') {
      this.screen = 'title';
      this.loadLevel(0);
      this.found = new Set([2, 4, 8]);
      this.score = 340;
      this.timeLeft = 118;
    } else if (shot === 'play') {
      this.screen = 'play';
      this.loadLevel(1);
      this.found = new Set([0, 3, 4]);
      this.score = 1250;
      this.timeLeft = 96;
      this.say('Found: The sail emblem vanished  (+140)', 99);
    } else if (shot === 'found') {
      this.screen = 'play';
      this.loadLevel(0);
      this.found = new Set([0, 2, 3, 5, 8]);
      this.score = 860;
      this.timeLeft = 74;
      this.hintsLeft = 2;
      this.hintPulse = { diff: 6, until: this.now + 99 };
      this.missMarks = [{ panel: 1, x: 120, y: 470, until: this.now + 99 }];
      this.say('Not a difference — minus 10 seconds!', 99);
    } else if (shot === 'win') {
      this.screen = 'win';
      this.loadLevel(2);
      this.found = new Set(this.level.diffs.map((_, i) => i));
      this.score = 3420;
      this.totalFound = 28;
      this.misses = 3;
      this.timeLeft = 61;
      this.say('All scenes solved! Time bonus +305', 99);
    }
  }
}
