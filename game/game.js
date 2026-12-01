// Tideline — boot, main loop, input, HUD, sound, and screenshot presets.
// The game starts on Day 1 at 15:00. ?shot=night|wreck|rescue|won jumps to a
// staged moment of the same running game, for taking real screenshots.
'use strict';

const canvas = document.getElementById('map');
const ctx = canvas.getContext('2d');
const keys = {};

const el = (id) => document.getElementById(id);
const ui = {
  clock: el('clock'), sound: el('sound'),
  mission: el('mission'), tasks: el('tasks'),
  tideName: el('tideName'), tideValue: el('tideValue'),
  tideBar: el('tideBar'), tideHint: el('tideHint'),
  toast: el('toast'), prompt: el('prompt'),
  overlay: el('overlay'), endTag: el('endTag'),
  endTitle: el('endTitle'), endText: el('endText'),
  healthBar: el('healthBar'), healthText: el('healthText'),
  hungerBar: el('hungerBar'), hungerText: el('hungerText'),
  invWood: el('invWood'), invFood: el('invFood'), invParts: el('invParts'),
};

// ---- tiny synthesized sound engine (WebAudio, no files) ----
const Sfx = {
  ctx: null,
  enabled: false,
  ensure() {
    try {
      if (!this.ctx) this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      if (this.ctx.state === 'suspended') this.ctx.resume();
    } catch (e) { /* audio is optional */ }
  },
  tone(freq, dur, type, vol, when) {
    if (!this.enabled || !this.ctx) return;
    try {
      const t0 = this.ctx.currentTime + (when || 0);
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = type || 'sine';
      o.frequency.setValueAtTime(freq, t0);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(vol || 0.12, t0 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g).connect(this.ctx.destination);
      o.start(t0);
      o.stop(t0 + dur + 0.05);
    } catch (e) { /* ignore */ }
  },
  pickup() { this.tone(660, 0.12, 'sine', 0.1); this.tone(880, 0.14, 'sine', 0.08, 0.07); },
  build() { this.tone(180, 0.16, 'triangle', 0.16); this.tone(120, 0.2, 'triangle', 0.14, 0.1); },
  beacon() { this.tone(523, 0.3, 'sine', 0.1); this.tone(659, 0.3, 'sine', 0.1, 0.12); this.tone(784, 0.5, 'sine', 0.1, 0.24); },
  win() {
    const notes = [523, 659, 784, 1047];
    notes.forEach((n, i) => this.tone(n, 0.4, 'sine', 0.11, i * 0.16));
  },
  hurt() { this.tone(110, 0.25, 'sawtooth', 0.08); },
};

// ---- screenshot presets: staged moments of the real game ----
// A staged moment still runs the real update loop, so what the screenshot
// shows is the game itself, not a mock-up.
function applyShot(shot) {
  const s = Tide.state;
  const takeAllParts = () => {
    for (const it of s.items) if (it.kind === 'part') it.taken = true;
    s.parts = 3;
  };
  if (shot === 'night') {
    // Night two: everything built, beacon lit, holding by the fire.
    // Day 2, 00:08 is 9 hours 8 minutes after the Day 1, 15:00 start.
    s.elapsed = 9 * 60 + 8;
    s.bridge = true; s.shelter = true; s.beacon = true;
    takeAllParts();
    s.wood = 0; s.food = 1; s.health = 100; s.hunger = 73;
    s.px = 668; s.py = 560;
    s.items.forEach((it) => { if (it.kind !== 'part') it.taken = true; });
    Tide.update(0.01, {});
  } else if (shot === 'wreck') {
    // Day one afternoon: the bridge stands, the player is at the wreck.
    s.elapsed = 23; // 15:23
    s.bridge = true;
    s.wood = 3; s.food = 0; s.parts = 1;
    s.items.forEach((it) => { if (it.kind === 'part' && it.x === 290) it.taken = true; });
    s.px = 305; s.py = 470;
    s.toast = '+3 Wood';
    s.toastT = 60;
  } else if (shot === 'rescue') {
    // Night two: the beacon is lit and the boat is on its way in.
    // Day 2, 01:13 is 10 hours 13 minutes after the start.
    s.elapsed = 10 * 60 + 13;
    s.bridge = true; s.shelter = true; s.beacon = true;
    takeAllParts();
    s.wood = 0; s.food = 1; s.health = 100; s.hunger = 66;
    s.px = 668; s.py = 560;
    s.items.forEach((it) => { if (it.kind !== 'part') it.taken = true; });
    s.boat.phase = 'sailing';
    s.boat.t = 11;
    s.boat.x = 1420 + (1010 - 1420) * (11 / 25);
    s.boat.y = 680 + (700 - 680) * (11 / 25);
    Tide.update(0.01, {});
  } else if (shot === 'won') {
    // The boat has docked: the rescued ending.
    // Day 2, 02:40 is 11 hours 40 minutes after the start.
    s.elapsed = 11 * 60 + 40;
    s.bridge = true; s.shelter = true; s.beacon = true;
    takeAllParts();
    s.wood = 0; s.food = 1; s.health = 100; s.hunger = 56;
    s.px = 668; s.py = 560;
    s.items.forEach((it) => { if (it.kind !== 'part') it.taken = true; });
    s.boat.phase = 'docked';
    s.boat.x = 1010; s.boat.y = 700;
    s.won = true;
    Tide.update(0.01, {});
  }
}

// ---- HUD ----
function renderHud() {
  const s = Tide.state;
  ui.clock.textContent = Tide.clockText();
  ui.mission.textContent = Tide.missionTitle();
  ui.tasks.innerHTML = Tide.tasks().map((t) =>
    '<div class="' + (t.done ? 'done' : '') + '"><span class="' + (t.done ? 'tick' : 'todo') + '">' +
    (t.done ? '✓' : '◇') + '</span>' + t.label + '</div>'
  ).join('');
  const level = Tide.tideLevel();
  ui.tideName.textContent = Tide.tideName();
  ui.tideValue.textContent = Math.round(level * 100) + '%';
  ui.tideBar.style.width = Math.round(level * 100) + '%';
  ui.tideHint.textContent = level >= 0.6
    ? 'Shoals flooded. Use the bridge.'
    : 'The western shoal is open.';
  ui.healthBar.style.width = Math.max(0, s.health) + '%';
  ui.healthText.textContent = Math.round(s.health);
  ui.hungerBar.style.width = Math.max(0, s.hunger) + '%';
  ui.hungerText.textContent = Math.round(s.hunger);
  ui.invWood.textContent = s.wood;
  ui.invFood.textContent = s.food;
  ui.invParts.textContent = s.parts;

  if (s.toastT > 0 && s.toast) {
    ui.toast.textContent = s.toast;
    ui.toast.classList.add('show');
  } else {
    ui.toast.classList.remove('show');
  }

  if (!s.won && !s.lost) {
    const action = Tide.nearestAction();
    if (action) {
      ui.prompt.innerHTML = '<kbd>E</kbd> ' + action.label;
      ui.prompt.classList.add('show');
    } else {
      ui.prompt.classList.remove('show');
    }
  } else {
    ui.prompt.classList.remove('show');
  }

  if (s.won || s.lost) {
    ui.overlay.hidden = false;
    if (s.won) {
      ui.endTag.textContent = 'CAPE VESPER · RESCUED';
      ui.endTitle.textContent = 'The light brought them home.';
      ui.endText.textContent = 'The rescue boat found the beacon. You are going home.';
    } else {
      ui.endTag.textContent = 'CAPE VESPER · LOST';
      ui.endTitle.textContent = 'The island kept you.';
      ui.endText.textContent = 'Your strength gave out before the boat came. Try again — the tide will be low at dawn.';
    }
  } else {
    ui.overlay.hidden = true;
  }
}

// ---- input ----
window.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
  keys[k] = true;
  Sfx.ensure();
  if (k === 'e') {
    const action = Tide.nearestAction();
    if (action) {
      const before = Tide.state.wood + Tide.state.parts;
      action.run();
      if (Tide.state.beacon) Sfx.beacon();
      else if (Tide.state.bridge || Tide.state.shelter) Sfx.build();
      else Sfx.pickup();
      void before;
    }
  }
  if (k === 'f') { if (Tide.eatBerry()) Sfx.pickup(); }
  if (k === 'r') { Tide.reset(); }
});
window.addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = false; });

canvas.addEventListener('pointerdown', (e) => {
  const r = canvas.getBoundingClientRect();
  const x = (e.clientX - r.left) * (canvas.width / r.width);
  const y = (e.clientY - r.top) * (canvas.height / r.height);
  const s = Tide.state;
  if (Tide.walkable(x, y)) { s.tx = x; s.ty = y; }
  Sfx.ensure();
});

ui.sound.addEventListener('click', () => {
  Sfx.ensure();
  Sfx.enabled = !Sfx.enabled;
  ui.sound.textContent = Sfx.enabled ? 'SOUND ON' : 'SOUND OFF';
  ui.sound.setAttribute('aria-pressed', String(Sfx.enabled));
  if (Sfx.enabled) Sfx.pickup();
});
el('restart').addEventListener('click', () => Tide.reset());

// ---- main loop ----
let last = performance.now();
let wasHurt = false;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const s = Tide.state;
  const wasWon = s.won;
  const hpBefore = s.health;
  Tide.update(dt, keys);
  if (s.health < hpBefore && !wasHurt) Sfx.hurt();
  wasHurt = s.health < hpBefore;
  if (s.won && !wasWon) Sfx.win();
  Tide.render(ctx);
  renderHud();
  requestAnimationFrame(frame);
}

// Boot.
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot) applyShot(shot);
requestAnimationFrame(frame);

// Handle for debugging and play-testing.
window.__tideline = { state: Tide.state, Tide };
