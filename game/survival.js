// Tideline — survival simulation: the world, the rules, and the state.
// This file knows nothing about drawing; island-art.js renders what is here.
// The canvas world is 1440 x 790 and holds three islands in a dark sea.
'use strict';

const Tide = (() => {
  const W = 1440;
  const H = 790;

  // Island bodies, as ellipses the player can walk on.
  const ISLANDS = {
    main: { cx: 720, cy: 440, rx: 330, ry: 250 },
    west: { cx: 330, cy: 480, rx: 135, ry: 105 },
    east: { cx: 1130, cy: 450, rx: 150, ry: 120 },
  };
  // The western shoal: a sandy strip that floods at high tide.
  const SHOAL = { x: 395, y: 440, w: 70, h: 90 };
  // The eastern causeway: a line of stones that never floods.
  const CAUSEWAY = { x: 985, y: 415, w: 70, h: 70 };

  const LIGHTHOUSE = { x: 720, y: 300 };
  const FIRE = { x: 690, y: 592 };
  const SHELTER_SPOT = { x: 618, y: 560 };
  const FLAG = { x: 430, y: 478 };
  const DOCK = { x: 1010, y: 700 };

  const TREES = [
    [560, 380], [840, 340], [950, 480], [600, 680], [800, 645], [980, 380],
    [520, 470], [700, 225], [880, 540], [640, 300], [1010, 560], [760, 250],
    [280, 430], [360, 540], [300, 520], [1080, 380], [1200, 480], [1150, 540],
  ];

  function freshItems() {
    return [
      { kind: 'wood', x: 560, y: 560, taken: false },
      { kind: 'wood', x: 880, y: 600, taken: false },
      { kind: 'wood', x: 640, y: 330, taken: false },
      { kind: 'wood', x: 1020, y: 540, taken: false },
      { kind: 'wood', x: 300, y: 430, taken: false },
      { kind: 'berry', x: 900, y: 420, taken: false },
      { kind: 'berry', x: 620, y: 640, taken: false },
      { kind: 'berry', x: 1120, y: 520, taken: false },
      { kind: 'berry', x: 470, y: 600, taken: false },
      { kind: 'part', x: 290, y: 500, taken: false },
      { kind: 'part', x: 860, y: 300, taken: false },
      { kind: 'part', x: 1150, y: 420, taken: false },
    ];
  }

  function freshState() {
    return {
      elapsed: 0, // game minutes since Day 1, 15:00
      px: 700, py: 500,
      tx: null, ty: null,
      health: 100, hunger: 100,
      wood: 0, food: 0, parts: 0,
      bridge: false, shelter: false, beacon: false,
      won: false, lost: false,
      toast: '', toastT: 0,
      hurtT: 0,
      nightSpawned: false,
      boat: { phase: 'idle', t: 0, x: 1420, y: 680 },
      creatures: [],
      items: freshItems(),
      facing: 1,
    };
  }

  const state = freshState();

  // ---- clock and tide ----
  function clockMinutes() { return 900 + state.elapsed; }
  function day() { return 1 + Math.floor(clockMinutes() / 1440); }
  function clockText() {
    const m = clockMinutes() % 1440;
    const hh = String(Math.floor(m / 60)).padStart(2, '0');
    const mm = String(Math.floor(m % 60)).padStart(2, '0');
    return 'DAY ' + String(day()).padStart(2, '0') + ' / ' + hh + ':' + mm;
  }
  function hour() { return Math.floor((clockMinutes() % 1440) / 60); }
  function isNight() { const h = hour(); return h >= 20 || h < 6; }
  // Tide runs a 6 game-hour cycle: low at the start, high 3 hours in.
  // The shoal is walkable while the tide stays under 60%, bridge or not.
  function tideLevel() {
    return (1 - Math.cos((state.elapsed / 360) * Math.PI * 2)) / 2;
  }
  // "High" means the shoal is flooded: same 60% line the crossing uses,
  // so the name and the hint under the gauge can never disagree.
  function tideName() { return tideLevel() >= 0.6 ? 'High tide' : 'Low tide'; }

  // ---- walkability ----
  function inEllipse(x, y, e) {
    const dx = (x - e.cx) / e.rx;
    const dy = (y - e.cy) / e.ry;
    return dx * dx + dy * dy <= 1;
  }
  function inRect(x, y, r) {
    return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
  }
  function walkable(x, y) {
    if (x < 20 || x > W - 20 || y < 20 || y > H - 20) return false;
    if (inEllipse(x, y, ISLANDS.main)) return true;
    if (inEllipse(x, y, ISLANDS.west)) return true;
    if (inEllipse(x, y, ISLANDS.east)) return true;
    if (inRect(x, y, CAUSEWAY)) return true;
    if (state.bridge && inRect(x, y, SHOAL)) return true;
    if (!state.bridge && tideLevel() < 0.6 && inRect(x, y, SHOAL)) return true;
    return false;
  }
  function blockedByTree(x, y) {
    for (const t of TREES) {
      const dx = x - t[0], dy = y - t[1];
      if (dx * dx + dy * dy < 18 * 18) return true;
    }
    return false;
  }
  function tryMove(nx, ny) {
    if (!walkable(nx, ny) || blockedByTree(nx, ny)) return false;
    state.px = nx;
    state.py = ny;
    return true;
  }
  function dist(ax, ay, bx, by) {
    return Math.hypot(ax - bx, ay - by);
  }

  // ---- interaction ----
  function nearestAction() {
    const p = state;
    let best = null;
    let bestD = 64;
    const consider = (x, y, label, run) => {
      const d = dist(p.px, p.py, x, y);
      if (d < bestD) { bestD = d; best = { label, run }; }
    };
    for (const it of p.items) {
      if (it.taken) continue;
      const name = it.kind === 'wood' ? 'Pick up wood'
        : it.kind === 'berry' ? 'Pick up berries' : 'Pick up beacon part';
      consider(it.x, it.y, name, () => takeItem(it));
    }
    if (!p.bridge) {
      consider(FLAG.x, FLAG.y,
        p.wood >= 3 ? 'Build the bridge  ·  3 wood' : 'Bridge needs 3 wood',
        () => buildBridge());
    }
    if (!p.shelter) {
      consider(SHELTER_SPOT.x, SHELTER_SPOT.y,
        p.wood >= 3 ? 'Raise the shelter  ·  3 wood' : 'Shelter needs 3 wood',
        () => buildShelter());
    }
    if (!p.beacon) {
      consider(LIGHTHOUSE.x, LIGHTHOUSE.y + 62,
        p.parts >= 3 ? 'Repair the lighthouse' : 'Beacon needs 3 parts  (' + p.parts + '/3)',
        () => repairBeacon());
    }
    return best;
  }

  function showToast(text) {
    state.toast = text;
    state.toastT = 2.6;
  }

  function takeItem(it) {
    it.taken = true;
    if (it.kind === 'wood') { state.wood += 3; showToast('+3 Wood'); }
    if (it.kind === 'berry') { state.food += 1; showToast('+1 Food'); }
    if (it.kind === 'part') {
      state.parts += 1;
      showToast('Beacon part ' + state.parts + '/3');
    }
    return it.kind;
  }

  function buildBridge() {
    if (state.wood < 3) return false;
    state.wood -= 3;
    state.bridge = true;
    showToast('Bridge built');
    return true;
  }

  function buildShelter() {
    if (state.wood < 3) return false;
    state.wood -= 3;
    state.shelter = true;
    showToast('Shelter raised');
    return true;
  }

  function repairBeacon() {
    if (state.parts < 3) return false;
    state.beacon = true;
    showToast('The beacon is lit');
    return true;
  }

  function eatBerry() {
    if (state.food <= 0 || state.won || state.lost) return false;
    state.food -= 1;
    state.hunger = Math.min(100, state.hunger + 35);
    showToast('Ate berries  ·  hunger +' + 35);
    return true;
  }

  // ---- creatures ----
  function spawnCreatures() {
    state.creatures = [
      { x: 420, y: 300, cool: 0 },
      { x: 1020, y: 300, cool: 0 },
      { x: 720, y: 680, cool: 0 },
    ];
    state.nightSpawned = true;
  }

  function updateCreatures(dt) {
    if (!isNight()) {
      if (state.creatures.length) state.creatures = [];
      state.nightSpawned = false;
      return;
    }
    if (!state.nightSpawned) spawnCreatures();
    const nearFire = dist(state.px, state.py, FIRE.x, FIRE.y) < 150;
    const nearShelter = state.shelter && dist(state.px, state.py, SHELTER_SPOT.x, SHELTER_SPOT.y) < 120;
    const safe = nearFire || nearShelter;
    for (const c of state.creatures) {
      const d = dist(c.x, c.y, state.px, state.py);
      const away = safe || d > 170;
      const sp = away ? 26 : 46;
      const dx = state.px - c.x, dy = state.py - c.y;
      const len = Math.hypot(dx, dy) || 1;
      const dir = away ? -1 : 1;
      c.x += (dx / len) * sp * dir * dt;
      c.y += (dy / len) * sp * dir * dt;
      c.x = Math.max(30, Math.min(W - 30, c.x));
      c.y = Math.max(30, Math.min(H - 30, c.y));
      if (c.cool > 0) c.cool -= dt;
      if (d < 26 && c.cool <= 0 && state.hurtT <= 0) {
        state.health = Math.max(0, state.health - 10);
        state.hurtT = 1.5;
        c.cool = 1.2;
        showToast('The dark bites!');
      }
    }
  }

  // ---- rescue boat ----
  function updateBoat(dt) {
    const b = state.boat;
    if (!state.beacon || state.won) return;
    if (b.phase === 'idle') {
      if (isNight()) { b.phase = 'sailing'; b.t = 0; }
      return;
    }
    if (b.phase === 'sailing') {
      b.t += dt;
      const k = Math.min(1, b.t / 25);
      b.x = 1420 + (DOCK.x - 1420) * k;
      b.y = 680 + (DOCK.y - 680) * k;
      if (k >= 1) {
        b.phase = 'docked';
        state.won = true;
      }
    }
  }

  function boatCountdown() {
    if (state.boat.phase !== 'sailing') return null;
    return Math.max(0, Math.ceil(25 - state.boat.t)) + 's';
  }

  // ---- tasks ----
  function tasks() {
    const done = (label) => ({ label, done: true });
    const todo = (label) => ({ label, done: false });
    return [
      state.bridge ? done('Build a bridge to the wreck') : todo('Build a bridge to the wreck'),
      state.shelter ? done('Build a shelter') : todo('Build a shelter'),
      state.parts >= 3 ? done('Find beacon parts  ·  3/3') : todo('Find beacon parts  ·  ' + state.parts + '/3'),
      state.beacon ? done('Repair the lighthouse') : todo('Repair the lighthouse'),
      state.won ? done('Rescue boat  ·  docked')
        : state.boat.phase === 'sailing' ? todo('Rescue boat  ·  ' + boatCountdown())
        : todo('Wait for the rescue boat'),
    ];
  }

  function missionTitle() {
    if (state.won) return 'They found your light.';
    if (state.beacon) return 'Hold for rescue.';
    return 'Light the beacon.';
  }

  // ---- main update ----
  function update(dt, keys) {
    if (state.won || state.lost) return;
    // 3 game minutes pass per real second.
    state.elapsed += dt * 3;
    if (state.toastT > 0) state.toastT -= dt;
    if (state.hurtT > 0) state.hurtT -= dt;

    // Hunger drains; an empty stomach eats into health.
    state.hunger = Math.max(0, state.hunger - dt * 0.22);
    if (state.hunger <= 0) state.health = Math.max(0, state.health - dt * 0.5);
    // The campfire heals anyone resting beside it.
    if (dist(state.px, state.py, FIRE.x, FIRE.y) < 140) {
      state.health = Math.min(100, state.health + dt * 0.9);
    }
    if (state.health <= 0) { state.lost = true; return; }

    // Movement: keys first, click-to-walk second.
    const speed = 175;
    let mx = 0, my = 0;
    if (keys['arrowup'] || keys['w']) my -= 1;
    if (keys['arrowdown'] || keys['s']) my += 1;
    if (keys['arrowleft'] || keys['a']) mx -= 1;
    if (keys['arrowright'] || keys['d']) mx += 1;
    if (mx || my) {
      const len = Math.hypot(mx, my);
      state.tx = null; state.ty = null;
      if (mx !== 0) state.facing = mx > 0 ? 1 : -1;
      tryMove(state.px + (mx / len) * speed * dt, state.py + (my / len) * speed * dt);
    } else if (state.tx !== null && state.ty !== null) {
      const dx = state.tx - state.px, dy = state.ty - state.py;
      const d = Math.hypot(dx, dy);
      if (d < 8) { state.tx = null; state.ty = null; }
      else {
        if (dx !== 0) state.facing = dx > 0 ? 1 : -1;
        const step = Math.min(d, speed * dt);
        if (!tryMove(state.px + (dx / d) * step, state.py + (dy / d) * step)) {
          state.tx = null; state.ty = null;
        }
      }
    }

    updateCreatures(dt);
    updateBoat(dt);
    if (state.health <= 0) state.lost = true;
  }

  function reset() {
    const fresh = freshState();
    for (const k of Object.keys(fresh)) state[k] = fresh[k];
  }

  return {
    W, H, ISLANDS, SHOAL, CAUSEWAY, LIGHTHOUSE, FIRE, SHELTER_SPOT, FLAG, DOCK, TREES,
    state, freshState, reset,
    clockText, isNight, tideLevel, tideName,
    walkable, tryMove, dist,
    nearestAction, eatBerry, tasks, missionTitle, boatCountdown,
    update,
  };
})();
