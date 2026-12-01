// Tideline — canvas painting: sea, islands, lighthouse, camp, creatures.
// Everything is drawn from the state in survival.js; no images are loaded.
'use strict';

Tide.render = function (ctx) {
  const s = Tide.state;
  const t = s.elapsed;

  drawSea(ctx, t);
  drawShoal(ctx);
  drawIsland(ctx, Tide.ISLANDS.main, '#5d8a4c', '#79a85e');
  drawIsland(ctx, Tide.ISLANDS.west, '#5d8a4c', '#79a85e');
  drawIsland(ctx, Tide.ISLANDS.east, '#5d8a4c', '#79a85e');
  drawWreck(ctx);
  drawCauseway(ctx);
  if (s.bridge) drawBridge(ctx);
  drawFlag(ctx);
  drawTrees(ctx);
  drawItems(ctx);
  drawCamp(ctx, t);
  drawLighthouse(ctx, t);
  drawCreatures(ctx, t);
  drawBoat(ctx, t);
  drawPlayer(ctx, t);
  drawNightTint(ctx);
  drawBeam(ctx, t);
  drawLabels(ctx);
};

function drawSea(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, 790);
  g.addColorStop(0, '#0e4a5c');
  g.addColorStop(0.55, '#0a3547');
  g.addColorStop(1, '#07222e');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1440, 790);
  // Slow drifting wave lines.
  ctx.strokeStyle = 'rgba(120, 200, 220, 0.10)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 7; i++) {
    const y = 60 + i * 110 + Math.sin(t * 0.02 + i) * 6;
    ctx.beginPath();
    for (let x = 0; x <= 1440; x += 60) {
      const yy = y + Math.sin(x * 0.012 + t * 0.03 + i * 2) * 7;
      if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
}

function drawIsland(ctx, e, rim, grass) {
  // Sand rim.
  ctx.fillStyle = '#d9c08a';
  ctx.beginPath();
  ctx.ellipse(e.cx, e.cy, e.rx + 16, e.ry + 14, 0, 0, Math.PI * 2);
  ctx.fill();
  // Grass body.
  ctx.fillStyle = grass;
  ctx.beginPath();
  ctx.ellipse(e.cx, e.cy, e.rx, e.ry, 0, 0, Math.PI * 2);
  ctx.fill();
  // A few darker grass patches for texture: small and sparse.
  ctx.fillStyle = rim;
  for (let i = 0; i < 6; i++) {
    const a = i * 2.4;
    const px = e.cx + Math.cos(a) * e.rx * 0.55;
    const py = e.cy + Math.sin(a * 1.3) * e.ry * 0.5;
    ctx.beginPath();
    ctx.ellipse(px, py, 18 + (i % 3) * 7, 8 + (i % 2) * 4, a, 0, Math.PI * 2);
    ctx.fill();
  }
}

// The wreck on the western island: a broken hull, tilted mast, torn sail.
function drawWreck(ctx) {
  const x = 330, y = 505;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.22);
  // Hull, half-buried in the sand.
  ctx.fillStyle = '#7c4a21';
  ctx.beginPath();
  ctx.moveTo(-58, -6);
  ctx.lineTo(58, -6);
  ctx.lineTo(44, 16);
  ctx.lineTo(-40, 16);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5d3a1a';
  ctx.fillRect(-58, -6, 116, 5);
  // Broken mast and a scrap of sail.
  ctx.strokeStyle = '#5d3a1a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(8, -6);
  ctx.lineTo(26, -58);
  ctx.stroke();
  ctx.fillStyle = '#e8e0c8';
  ctx.beginPath();
  ctx.moveTo(26, -58);
  ctx.lineTo(52, -34);
  ctx.lineTo(26, -30);
  ctx.closePath();
  ctx.fill();
  // Scattered planks.
  ctx.fillStyle = '#a4712f';
  ctx.fillRect(-70, 20, 26, 5);
  ctx.fillRect(48, 22, 22, 5);
  ctx.restore();
}

function drawShoal(ctx) {
  const s = Tide.state;
  const r = Tide.SHOAL;
  const level = Tide.tideLevel();
  // At low tide the shoal is sand; at high tide it is under water.
  if (level < 0.6) {
    ctx.fillStyle = '#d9c08a';
    roundRect(ctx, r.x, r.y, r.w, r.h, 12);
    ctx.fill();
  } else {
    ctx.fillStyle = 'rgba(70, 160, 190, 0.55)';
    roundRect(ctx, r.x, r.y, r.w, r.h, 12);
    ctx.fill();
    ctx.strokeStyle = 'rgba(200, 235, 245, 0.5)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      const y = r.y + 20 + i * 26;
      ctx.beginPath();
      ctx.moveTo(r.x + 8, y);
      ctx.quadraticCurveTo(r.x + r.w / 2, y + 8, r.x + r.w - 8, y);
      ctx.stroke();
    }
  }
}

function drawCauseway(ctx) {
  const r = Tide.CAUSEWAY;
  ctx.fillStyle = '#8d97a0';
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.ellipse(r.x + 10 + i * 18, r.y + 18 + (i % 2) * 26, 13, 10, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawBridge(ctx) {
  const r = Tide.SHOAL;
  ctx.fillStyle = '#a4712f';
  roundRect(ctx, r.x - 4, r.y + 6, r.w + 8, r.h - 12, 6);
  ctx.fill();
  ctx.fillStyle = '#c98a3d';
  for (let i = 0; i < 6; i++) {
    const y = r.y + 12 + i * 12;
    ctx.fillRect(r.x - 2, y, r.w + 4, 7);
  }
  ctx.fillStyle = '#7c5220';
  ctx.fillRect(r.x - 2, r.y + 6, 3, r.h - 12);
  ctx.fillRect(r.x + r.w - 1, r.y + 6, 3, r.h - 12);
}

function drawFlag(ctx) {
  const f = Tide.FLAG;
  const s = Tide.state;
  ctx.strokeStyle = '#e8e0c8';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(f.x, f.y + 18);
  ctx.lineTo(f.x, f.y - 26);
  ctx.stroke();
  ctx.fillStyle = s.bridge ? '#39d0c0' : '#e8a83e';
  ctx.beginPath();
  ctx.moveTo(f.x, f.y - 26);
  ctx.lineTo(f.x + 22, f.y - 19);
  ctx.lineTo(f.x, f.y - 12);
  ctx.closePath();
  ctx.fill();
}

function drawTrees(ctx) {
  for (const tr of Tide.TREES) {
    const x = tr[0], y = tr[1];
    ctx.fillStyle = '#6b4a26';
    ctx.fillRect(x - 2, y + 6, 4, 10);
    ctx.fillStyle = '#2f6b3c';
    ctx.beginPath();
    ctx.moveTo(x, y - 26);
    ctx.lineTo(x - 14, y + 8);
    ctx.lineTo(x + 14, y + 8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#3a7d46';
    ctx.beginPath();
    ctx.moveTo(x, y - 18);
    ctx.lineTo(x - 9, y + 4);
    ctx.lineTo(x + 9, y + 4);
    ctx.closePath();
    ctx.fill();
  }
}

function drawItems(ctx) {
  const s = Tide.state;
  for (const it of s.items) {
    if (it.taken) continue;
    if (it.kind === 'wood') {
      ctx.fillStyle = '#c98a3d';
      ctx.fillRect(it.x - 12, it.y - 4, 24, 6);
      ctx.fillStyle = '#a4712f';
      ctx.fillRect(it.x - 9, it.y + 3, 20, 5);
      ctx.fillStyle = '#e8b45a';
      ctx.fillRect(it.x - 12, it.y - 4, 4, 6);
    } else if (it.kind === 'berry') {
      ctx.fillStyle = '#3a7d46';
      ctx.beginPath();
      ctx.arc(it.x, it.y, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e8705a';
      for (const off of [[-5, -3], [4, -4], [0, 4]]) {
        ctx.beginPath();
        ctx.arc(it.x + off[0], it.y + off[1], 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // Beacon part: a glowing cyan diamond.
      ctx.save();
      ctx.shadowColor = '#39d0c0';
      ctx.shadowBlur = 12;
      ctx.fillStyle = '#39d0c0';
      ctx.beginPath();
      ctx.moveTo(it.x, it.y - 12);
      ctx.lineTo(it.x + 9, it.y);
      ctx.lineTo(it.x, it.y + 12);
      ctx.lineTo(it.x - 9, it.y);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      ctx.fillStyle = '#eafffb';
      ctx.beginPath();
      ctx.arc(it.x, it.y, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawCamp(ctx, t) {
  const s = Tide.state;
  const f = Tide.FIRE;
  // Campfire: stone ring, logs, flickering flame, warm glow.
  ctx.fillStyle = '#8d97a0';
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(f.x + Math.cos(a) * 16, f.y + Math.sin(a) * 10, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  const flick = Math.sin(t * 0.35) * 2 + Math.sin(t * 0.9) * 1.5;
  const glow = ctx.createRadialGradient(f.x, f.y, 4, f.x, f.y, 64);
  glow.addColorStop(0, 'rgba(255, 170, 60, 0.5)');
  glow.addColorStop(1, 'rgba(255, 170, 60, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(f.x, f.y, 64, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ff8c2e';
  ctx.beginPath();
  ctx.moveTo(f.x, f.y - 16 - flick);
  ctx.quadraticCurveTo(f.x + 9, f.y - 2, f.x, f.y + 6);
  ctx.quadraticCurveTo(f.x - 9, f.y - 2, f.x, f.y - 16 - flick);
  ctx.fill();
  ctx.fillStyle = '#ffd23e';
  ctx.beginPath();
  ctx.moveTo(f.x, f.y - 9 - flick * 0.6);
  ctx.quadraticCurveTo(f.x + 5, f.y, f.x, f.y + 5);
  ctx.quadraticCurveTo(f.x - 5, f.y, f.x, f.y - 9 - flick * 0.6);
  ctx.fill();
  // Shelter tent, once built.
  if (s.shelter) {
    const sp = Tide.SHELTER_SPOT;
    ctx.fillStyle = '#d9c08a';
    ctx.beginPath();
    ctx.moveTo(sp.x, sp.y - 34);
    ctx.lineTo(sp.x - 30, sp.y + 12);
    ctx.lineTo(sp.x + 30, sp.y + 12);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#8a6b3a';
    ctx.beginPath();
    ctx.moveTo(sp.x, sp.y - 34);
    ctx.lineTo(sp.x - 30, sp.y + 12);
    ctx.lineTo(sp.x - 8, sp.y + 12);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#2e2113';
    ctx.beginPath();
    ctx.moveTo(sp.x, sp.y + 12);
    ctx.lineTo(sp.x - 7, sp.y - 6);
    ctx.lineTo(sp.x + 7, sp.y - 6);
    ctx.closePath();
    ctx.fill();
  }
}

function drawLighthouse(ctx, t) {
  const s = Tide.state;
  const L = Tide.LIGHTHOUSE;
  // Stone base.
  ctx.fillStyle = '#9aa3ab';
  ctx.beginPath();
  ctx.ellipse(L.x, L.y + 78, 52, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  // Tower: white with red bands, slightly tapered.
  ctx.fillStyle = '#f2ede0';
  ctx.beginPath();
  ctx.moveTo(L.x - 26, L.y + 76);
  ctx.lineTo(L.x - 16, L.y - 52);
  ctx.lineTo(L.x + 16, L.y - 52);
  ctx.lineTo(L.x + 26, L.y + 76);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c0392b';
  ctx.beginPath();
  ctx.moveTo(L.x - 22, L.y + 34);
  ctx.lineTo(L.x - 19, L.y + 2);
  ctx.lineTo(L.x + 19, L.y + 2);
  ctx.lineTo(L.x + 22, L.y + 34);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c0392b';
  ctx.beginPath();
  ctx.moveTo(L.x - 18, L.y - 28);
  ctx.lineTo(L.x - 16, L.y - 52);
  ctx.lineTo(L.x + 16, L.y - 52);
  ctx.lineTo(L.x + 18, L.y - 28);
  ctx.closePath();
  ctx.fill();
  // Lamp room and cap.
  ctx.fillStyle = '#2e3a44';
  ctx.fillRect(L.x - 18, L.y - 72, 36, 20);
  ctx.fillStyle = s.beacon ? '#ffd23e' : '#8a94a0';
  ctx.fillRect(L.x - 13, L.y - 68, 26, 12);
  ctx.fillStyle = '#c0392b';
  ctx.beginPath();
  ctx.moveTo(L.x - 21, L.y - 72);
  ctx.lineTo(L.x, L.y - 88);
  ctx.lineTo(L.x + 21, L.y - 72);
  ctx.closePath();
  ctx.fill();
  // Door.
  ctx.fillStyle = '#2e2113';
  ctx.beginPath();
  ctx.moveTo(L.x - 8, L.y + 76);
  ctx.lineTo(L.x - 8, L.y + 52);
  ctx.quadraticCurveTo(L.x, L.y + 44, L.x + 8, L.y + 52);
  ctx.lineTo(L.x + 8, L.y + 76);
  ctx.closePath();
  ctx.fill();
  if (s.beacon) {
    const glow = ctx.createRadialGradient(L.x, L.y - 62, 2, L.x, L.y - 62, 70);
    glow.addColorStop(0, 'rgba(255, 210, 62, 0.55)');
    glow.addColorStop(1, 'rgba(255, 210, 62, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(L.x, L.y - 62, 70, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawCreatures(ctx, t) {
  for (const c of Tide.state.creatures) {
    const bob = Math.sin(t * 0.2 + c.x) * 2;
    ctx.fillStyle = '#5b2d8e';
    ctx.beginPath();
    ctx.arc(c.x, c.y + bob, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#6b3fa0';
    ctx.beginPath();
    ctx.arc(c.x - 10, c.y + bob + 6, 9, 0, Math.PI * 2);
    ctx.arc(c.x + 11, c.y + bob + 5, 8, 0, Math.PI * 2);
    ctx.fill();
    // Glowing eyes.
    ctx.save();
    ctx.shadowColor = '#ff5a3c';
    ctx.shadowBlur = 10;
    ctx.fillStyle = '#ff6a4a';
    ctx.beginPath();
    ctx.arc(c.x - 6, c.y + bob - 2, 3.4, 0, Math.PI * 2);
    ctx.arc(c.x + 6, c.y + bob - 2, 3.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawBoat(ctx, t) {
  const b = Tide.state.boat;
  if (b.phase === 'idle') return;
  const bob = Math.sin(t * 0.25) * 2;
  const x = b.x, y = b.y + bob;
  // Wake.
  ctx.strokeStyle = 'rgba(220, 240, 250, 0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - 52, y + 10);
  ctx.quadraticCurveTo(x - 80, y + 16, x - 108, y + 8);
  ctx.moveTo(x - 52, y + 14);
  ctx.quadraticCurveTo(x - 78, y + 22, x - 100, y + 18);
  ctx.stroke();
  // Hull and cabin, warmly lit.
  ctx.fillStyle = '#7c4a21';
  ctx.beginPath();
  ctx.moveTo(x - 44, y);
  ctx.lineTo(x + 44, y);
  ctx.lineTo(x + 32, y + 14);
  ctx.lineTo(x - 32, y + 14);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f2ede0';
  ctx.fillRect(x - 16, y - 16, 32, 16);
  ctx.fillStyle = '#ffd23e';
  ctx.fillRect(x - 10, y - 12, 8, 8);
  ctx.fillRect(x + 4, y - 12, 8, 8);
  // Mast light.
  ctx.save();
  ctx.shadowColor = '#ffd23e';
  ctx.shadowBlur = 12;
  ctx.fillStyle = '#ffe98a';
  ctx.beginPath();
  ctx.arc(x, y - 26, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = '#5d3a1a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, y - 24);
  ctx.lineTo(x, y);
  ctx.stroke();
}

function drawPlayer(ctx, t) {
  const s = Tide.state;
  const x = s.px, y = s.py;
  const bob = Math.sin(t * 0.3) * 1.5;
  // Lantern glow at night.
  if (Tide.isNight()) {
    const glow = ctx.createRadialGradient(x, y, 4, x, y, 46);
    glow.addColorStop(0, 'rgba(255, 200, 90, 0.4)');
    glow.addColorStop(1, 'rgba(255, 200, 90, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y, 46, 0, Math.PI * 2);
    ctx.fill();
  }
  // Hooded figure: cloak, head, satchel, lantern dot.
  ctx.fillStyle = '#e8b23a';
  ctx.beginPath();
  ctx.moveTo(x, y - 18 + bob);
  ctx.quadraticCurveTo(x - 11, y + 2, x - 9, y + 12 + bob);
  ctx.lineTo(x + 9, y + 12 + bob);
  ctx.quadraticCurveTo(x + 11, y + 2, x, y - 18 + bob);
  ctx.fill();
  ctx.fillStyle = '#f3d9a0';
  ctx.beginPath();
  ctx.arc(x, y - 12 + bob, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8a6b3a';
  ctx.fillRect(x + s.facing * 8 - 2, y - 2 + bob, 5, 7);
  ctx.fillStyle = '#ffd23e';
  ctx.beginPath();
  ctx.arc(x + s.facing * 12, y + 2 + bob, 2.6, 0, Math.PI * 2);
  ctx.fill();
  // Soft shadow.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
  ctx.beginPath();
  ctx.ellipse(x, y + 14, 11, 4, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawNightTint(ctx) {
  const s = Tide.state;
  const h = (() => {
    const m = (900 + s.elapsed) % 1440;
    return Math.floor(m / 60);
  })();
  let alpha = 0;
  if (h >= 20 || h < 6) alpha = 0.42;
  else if (h === 19) alpha = 0.2;
  else if (h === 6) alpha = 0.2;
  if (alpha <= 0) return;
  ctx.fillStyle = 'rgba(5, 16, 36, ' + alpha + ')';
  ctx.fillRect(0, 0, 1440, 790);
}

function drawBeam(ctx, t) {
  // The beam only sweeps while the beacon is lit and it is night; by day the
  // lamp stays dark so the player can see the tower is still unrepaired.
  const s = Tide.state;
  if (!s.beacon || !Tide.isNight()) return;
  const L = Tide.LIGHTHOUSE;
  const ang = t * 0.008;
  const len = 560;
  const spread = 0.16;
  const gx = L.x, gy = L.y - 62;
  const grad = ctx.createLinearGradient(gx, gy, gx + Math.cos(ang) * len, gy + Math.sin(ang) * len);
  grad.addColorStop(0, 'rgba(255, 230, 140, 0.55)');
  grad.addColorStop(1, 'rgba(255, 230, 140, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(gx, gy);
  ctx.lineTo(gx + Math.cos(ang - spread) * len, gy + Math.sin(ang - spread) * len);
  ctx.lineTo(gx + Math.cos(ang + spread) * len, gy + Math.sin(ang + spread) * len);
  ctx.closePath();
  ctx.fill();
}

function drawLabels(ctx) {
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(243, 234, 210, 0.92)';
  ctx.font = '600 21px Georgia, "Times New Roman", serif';
  ctx.fillText('Cape Vesper', 720, 178);
  ctx.font = '11px "Avenir Next", "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = 'rgba(243, 234, 210, 0.6)';
  ctx.fillText('L I G H T H O U S E', 720, 196);
  ctx.font = '600 19px Georgia, "Times New Roman", serif';
  ctx.fillStyle = 'rgba(243, 234, 210, 0.92)';
  ctx.fillText('The Wreck', 330, 620);
  ctx.font = '11px "Avenir Next", "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = 'rgba(243, 234, 210, 0.6)';
  ctx.fillText('B E A C O N   P A R T', 330, 638);
  ctx.font = '600 19px Georgia, "Times New Roman", serif';
  ctx.fillStyle = 'rgba(243, 234, 210, 0.92)';
  ctx.fillText('East Lookout', 1130, 610);
  ctx.font = '11px "Avenir Next", "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = 'rgba(243, 234, 210, 0.6)';
  ctx.fillText('B E A C O N   P A R T', 1130, 628);
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}
