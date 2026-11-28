// Everything the player sees: dusk farmyard, the turkey, the farmer, ovens,
// knives, corn, HUD, title and end screens. One canvas, one coherent autumn
// palette, all art from art.js. Screens: title / play / paused / over.
import { ACTS, COLORS, FONT, TOTAL_DISTANCE_M, VIEW_H, VIEW_W } from './config.js';
import { drawBarn, drawBellPost, drawCorn, drawCornStalk, drawFarmer, drawFence, drawForestGate, drawGravyBoat, drawKnife, drawOven, drawTree, drawTurkey, drawWarningChevron } from './art.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

function drawSky(ctx, state) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, COLORS.duskSkyTop);
  g.addColorStop(0.55, COLORS.duskSkyMid);
  g.addColorStop(1, COLORS.duskSkyLow);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // Low sun, the dinner bell's light.
  const sunX = 1020 - (state.cameraX * 0.02) % 200;
  const sun = ctx.createRadialGradient(sunX, 150, 10, sunX, 150, 120);
  sun.addColorStop(0, 'rgba(255,214,130,0.95)');
  sun.addColorStop(0.4, 'rgba(255,150,80,0.5)');
  sun.addColorStop(1, 'rgba(255,150,80,0)');
  ctx.fillStyle = sun;
  ctx.beginPath();
  ctx.arc(sunX, 150, 120, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffdf8a';
  ctx.beginPath();
  ctx.arc(sunX, 150, 46, 0, Math.PI * 2);
  ctx.fill();
  // Drifting clouds.
  ctx.fillStyle = 'rgba(255,200,170,0.16)';
  for (let i = 0; i < 4; i += 1) {
    const cx = ((i * 340 - state.cameraX * 0.05) % (VIEW_W + 200) + VIEW_W + 200) % (VIEW_W + 200) - 100;
    ctx.beginPath();
    ctx.ellipse(cx, 70 + i * 42, 90, 18, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawGround(ctx, state) {
  const act = state.act;
  // Ground band.
  ctx.fillStyle = act === 2 ? '#3d5a24' : act === 1 ? '#7d9b3f' : COLORS.ground;
  ctx.fillRect(0, 520, VIEW_W, VIEW_H - 520);
  ctx.fillStyle = act === 2 ? '#2e4a1c' : act === 1 ? COLORS.grassDark : '#5a3a1e';
  ctx.fillRect(0, 520, VIEW_W, 10);
  // Dirt track / grass tufts scrolling by.
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 14; i += 1) {
    const x = ((i * 173 - state.cameraX) % (VIEW_W + 120) + VIEW_W + 120) % (VIEW_W + 120) - 60;
    ctx.beginPath();
    ctx.moveTo(x, 560 + (i % 4) * 32);
    ctx.lineTo(x + 26, 560 + (i % 4) * 32);
    ctx.stroke();
  }
  if (state.variant === 'B') {
    // Variant B's ground line is lower and harder.
    ctx.fillStyle = '#4a3016';
    ctx.fillRect(0, 600, VIEW_W, VIEW_H - 600);
    ctx.fillStyle = '#7d9b3f';
    ctx.fillRect(0, 600, VIEW_W, 8);
  }
}

function drawBackdrop(ctx, state) {
  // Barn in act 1, corn rows in act 2, pines in act 3 — parallax, slow.
  if (state.act === 0) {
    drawBarn(ctx, 1050 - (state.cameraX * 0.12) % 1400, 520, 1);
    drawBarn(ctx, 250 - (state.cameraX * 0.12) % 1400, 520, 0.7);
    // The dinner bell stands by the main barn: when it rings, dinner is served.
    drawBellPost(ctx, 1050 - (state.cameraX * 0.12) % 1400 - 150, 520, 0.95, state.time);
  } else if (state.act === 1) {
    for (let i = 0; i < 9; i += 1) {
      const x = ((i * 170 - state.cameraX * 0.3) % (VIEW_W + 200) + VIEW_W + 200) % (VIEW_W + 200) - 100;
      drawCornStalk(ctx, x, 520, 1.4, state.time * 1.2 + i);
    }
  } else {
    for (let i = 0; i < 7; i += 1) {
      const x = ((i * 220 - state.cameraX * 0.3) % (VIEW_W + 200) + VIEW_W + 200) % (VIEW_W + 200) - 100;
      drawTree(ctx, x, 520, 1.5);
    }
  }
  // The Forest Gate glows on the horizon as the turkey nears it.
  const remaining = TOTAL_DISTANCE_M - state.distanceM;
  if (remaining < 160) {
    const gateX = VIEW_W - 120 - remaining * 2;
    ctx.save();
    ctx.globalAlpha = Math.max(0.25, 1 - remaining / 160);
    drawForestGate(ctx, gateX, 520, 0.9, state.time);
    ctx.restore();
  }
}

function drawDecor(ctx, state) {
  for (const d of state.decor) {
    const x = d.wx - state.cameraX;
    if (x < -80 || x > VIEW_W + 80) continue;
    if (d.kind === 'fence') drawFence(ctx, x, 540, 0.9);
    else if (d.kind === 'bell') drawBellPost(ctx, x, 545, 1, state.time);
    else if (d.kind === 'stalk') drawCornStalk(ctx, x, 560, 0.9, state.time + d.wx);
    else if (d.kind === 'tree') drawTree(ctx, x, 540, 0.9);
    else {
      ctx.fillStyle = '#c9a227';
      ctx.beginPath();
      ctx.ellipse(x, 545, 26, 14, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawFeatherLives(ctx, x, y, lives) {
  for (let i = 0; i < 3; i += 1) {
    ctx.save();
    ctx.translate(x + i * 30, y);
    if (i < lives) {
      ctx.fillStyle = '#e07840';
      ctx.beginPath();
      ctx.ellipse(0, 0, 9, 14, -0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#c97b2d';
      ctx.beginPath();
      ctx.ellipse(0, 0, 4, 9, -0.4, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.strokeStyle = 'rgba(255,233,184,0.5)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 0, 9, 14, -0.4, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }
}

function drawHud(ctx, state) {
  const remaining = Math.max(0, Math.ceil(TOTAL_DISTANCE_M - state.distanceM));
  ctx.fillStyle = COLORS.hudPanel;
  ctx.beginPath();
  ctx.roundRect(16, 14, 1248, 64, 12);
  ctx.fill();
  ctx.fillStyle = COLORS.hudText;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = `bold 26px ${FONT}`;
  ctx.fillText(`SCORE ${state.score}`, 34, 46);
  ctx.font = `bold 24px ${FONT}`;
  ctx.fillStyle = remaining < 120 ? '#ffb347' : COLORS.hudText;
  ctx.fillText(`FOREST ${remaining}m`, 300, 46);
  ctx.fillStyle = COLORS.hudText;
  ctx.font = `bold 20px ${FONT}`;
  ctx.fillText('LIVES', 560, 46);
  drawFeatherLives(ctx, 640, 46, state.lives);
  if (state.shield) {
    ctx.fillStyle = '#f7e8c9';
    ctx.font = `bold 20px ${FONT}`;
    ctx.fillText('🛡 GRAVY SHIELD', 740, 46);
  }
  // Act label, right side.
  ctx.textAlign = 'right';
  ctx.font = `bold 22px ${FONT}`;
  ctx.fillText(ACTS[state.act].name, 1246, 38);
  ctx.font = `16px ${FONT}`;
  ctx.fillStyle = '#d8c49a';
  ctx.fillText(ACTS[state.act].tag, 1246, 62);
  // Farmer threat meter: how close the net is.
  const threat = 1 - state.farmerGap / 340;
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.beginPath();
  ctx.roundRect(16, 88, 300, 20, 10);
  ctx.fill();
  ctx.fillStyle = threat > 0.66 ? COLORS.danger : threat > 0.33 ? '#ff9a3d' : '#7dd069';
  ctx.beginPath();
  ctx.roundRect(16, 88, 300 * threat, 20, 10);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = `bold 13px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.fillText('FARMER', 24, 98);
  ctx.textAlign = 'right';
  ctx.fillText(threat > 0.66 ? 'HE IS RIGHT BEHIND YOU!' : threat > 0.33 ? 'CLOSING IN…' : 'FAR BEHIND', 308, 98);
  // Run progress to the Forest Gate: the run's life as one glanceable bar —
  // turkey dot travels the track, the gate waits at the right end, and the
  // metres left are printed at the gate so the goal reads from second one.
  const progX = 340;
  const progW = 904;
  const prog = Math.min(1, state.distanceM / TOTAL_DISTANCE_M);
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.beginPath();
  ctx.roundRect(progX, 88, progW, 20, 10);
  ctx.fill();
  ctx.fillStyle = '#7dd069';
  ctx.beginPath();
  ctx.roundRect(progX, 88, Math.max(20, progW * prog), 20, 10);
  ctx.fill();
  // Gate marker at the finish.
  ctx.fillStyle = '#ffe9b8';
  ctx.fillRect(progX + progW - 4, 82, 4, 32);
  ctx.beginPath();
  ctx.moveTo(progX + progW, 82);
  ctx.lineTo(progX + progW + 16, 87);
  ctx.lineTo(progX + progW, 92);
  ctx.closePath();
  ctx.fill();
  // Turkey dot on the track.
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(progX + progW * prog, 98, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2a12';
  ctx.beginPath();
  ctx.arc(progX + progW * prog, 98, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = `bold 13px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.fillText('TO THE FOREST GATE', progX + 12, 98);
  ctx.textAlign = 'right';
  ctx.fillText(remaining > 0 ? `${remaining}m TO GO` : 'AT THE GATE!', progX + progW - 12, 98);
}

function drawWorldA(ctx, state) {
  drawSky(ctx, state);
  drawBackdrop(ctx, state);
  drawGround(ctx, state);
  drawDecor(ctx, state);
  // Gravy + corn.
  for (const g of state.gravy) {
    const x = g.wx - state.cameraX;
    if (x > -60 && x < VIEW_W + 60) drawGravyBoat(ctx, x, g.y, 1, state.time * 2);
  }
  for (const c of state.corns) {
    const x = c.wx - state.cameraX;
    if (x > -40 && x < VIEW_W + 40) drawCorn(ctx, x, c.y, 1, state.time * 3 + c.wx);
  }
  // Ovens.
  for (const o of state.ovens) {
    const x = o.wx - state.cameraX;
    if (x > -120 && x < VIEW_W + 120) drawOven(ctx, x, o.y, 1, state.time);
  }
  // Knives.
  for (const k of state.knives) {
    const x = k.wx - state.cameraX;
    if (x > -120 && x < VIEW_W + 120) drawKnife(ctx, x, k.y, 1, k.angle);
  }
  // Danger telegraphs: a knife about to fly in gets a pulsing chevron on the
  // edge it enters from, so a hit never arrives without a split-second warning.
  for (const k of state.knives) {
    const x = k.wx - state.cameraX;
    if (k.kind === 'fall') {
      if (k.y < 6 && x > 40 && x < VIEW_W - 40) drawWarningChevron(ctx, x, 128, state.time, Math.PI / 2);
    } else if (x >= VIEW_W - 10 && x < VIEW_W + 170) {
      drawWarningChevron(ctx, VIEW_W - 22, Math.min(VIEW_H - 30, Math.max(130, k.y)), state.time, Math.PI);
    }
  }
  // Farmer telegraph: when the net is nearly on the turkey, the screen edges
  // burn red — the chase's danger reads without looking at the meter.
  if (!state.over && state.farmerGap < 115) {
    const pulse = 0.10 + 0.07 * Math.sin(state.time * 9);
    const vg = ctx.createRadialGradient(640, 360, 300, 640, 360, 780);
    vg.addColorStop(0, 'rgba(255,40,20,0)');
    vg.addColorStop(1, `rgba(255,40,20,${pulse + 0.10})`);
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  }
  // Farmer behind, turkey ahead — both big enough to read at a glance.
  const blink = state.invuln > 0 && Math.floor(state.time * 12) % 2 === 0;
  ctx.save();
  if (blink) ctx.globalAlpha = 0.35;
  drawFarmer(ctx, state.farmer.x, state.farmer.y, 1.15, state.phase);
  drawTurkey(ctx, state.turkey.x, state.turkey.y, 1.15, state.phase, 1);
  ctx.restore();
  if (state.shield) {
    ctx.strokeStyle = 'rgba(247,232,201,0.85)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(state.turkey.x, state.turkey.y, 52, 0, Math.PI * 2);
    ctx.stroke();
  }
  if (state.flash > 0) {
    ctx.fillStyle = `rgba(255,60,30,${state.flash * 0.5})`;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  }
}

function drawWorldB(ctx, state) {
  drawSky(ctx, state);
  drawBackdrop(ctx, state);
  drawGround(ctx, state);
  drawDecor(ctx, state);
  for (const g of state.gravy) {
    const x = g.wx - state.cameraX;
    if (x > -60 && x < VIEW_W + 60) drawGravyBoat(ctx, x, g.y, 1, state.time * 2);
  }
  for (const c of state.corns) {
    const x = c.wx - state.cameraX;
    if (x > -40 && x < VIEW_W + 40) drawCorn(ctx, x, c.y, 1, state.time * 3 + c.wx);
  }
  for (const o of state.ovens) {
    const x = o.wx - state.cameraX;
    if (x > -140 && x < VIEW_W + 140) {
      // Oven pit: flames licking out of a hole in the ground.
      ctx.save();
      ctx.translate(x, 600);
      ctx.fillStyle = '#1c1c22';
      ctx.beginPath();
      ctx.ellipse(0, 6, o.w / 2, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      drawOven(ctx, 0, -o.h + 10, 0.85, state.time);
      ctx.restore();
    }
  }
  for (const f of state.fences) {
    const x = f.wx - state.cameraX;
    if (x > -80 && x < VIEW_W + 80) drawFence(ctx, x, 600, 1.1);
  }
  for (const k of state.knives) {
    const x = k.wx - state.cameraX;
    if (x > -120 && x < VIEW_W + 120) drawKnife(ctx, x, k.y, 1.1, k.angle);
  }
  const t = state.turkey;
  const blink = state.invuln > 0 && Math.floor(state.time * 12) % 2 === 0;
  ctx.save();
  if (blink) ctx.globalAlpha = 0.35;
  if (t.ducking) {
    ctx.save();
    ctx.translate(t.x, t.y + 28);
    ctx.scale(1.25, 0.45);
    ctx.translate(-t.x, -(t.y + 28));
    drawTurkey(ctx, t.x, t.y + 28, 1, state.phase, 1);
    ctx.restore();
  } else {
    drawTurkey(ctx, t.x, t.y + 28, 1, t.grounded ? state.phase : 0.6, 1);
  }
  drawFarmer(ctx, state.farmer.x, state.farmer.y, 1.05, state.phase);
  ctx.restore();
  if (state.shield) {
    ctx.strokeStyle = 'rgba(247,232,201,0.85)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(t.x, t.y + 28, 52, 0, Math.PI * 2);
    ctx.stroke();
  }
  if (state.flash > 0) {
    ctx.fillStyle = `rgba(255,60,30,${state.flash * 0.5})`;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  }
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(16,10,8,0.78)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 16);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,233,184,0.5)';
  ctx.lineWidth = 2;
  ctx.stroke();
}

function drawTitle(ctx, state, best) {
  panel(ctx, 190, 120, 900, 480);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffb347';
  ctx.font = `bold 84px ${FONT}`;
  ctx.fillText('TURKEY RUN', 640, 230);
  ctx.fillStyle = COLORS.hudText;
  ctx.font = `bold 26px ${FONT}`;
  ctx.fillText('One turkey. One farmyard. One dinner bell.', 640, 278);
  ctx.fillStyle = '#d8c49a';
  ctx.font = `20px ${FONT}`;
  ctx.fillText('Thanksgiving is tonight. The farmer, his oven and his carving', 640, 316);
  ctx.fillText('knife all want you on the table. Reach the Forest Gate — 900 m.', 640, 344);
  // The goal and the danger, in one strip, readable before the first run.
  ctx.fillStyle = '#ffb347';
  ctx.font = `bold 22px ${FONT}`;
  ctx.fillText('GOAL: THE FOREST GATE · 900 m — OUTRUN THE NET', 640, 372);
  // The cast, drawn live on the title — clear of the text lines.
  drawTurkey(ctx, 380, 435, 1.2, state.phase, 1);
  drawFarmer(ctx, 265, 445, 1.1, state.phase);
  drawOven(ctx, 895, 470, 0.85, state.time);
  drawKnife(ctx, 800, 395, 0.85, -0.5);
  drawCorn(ctx, 520, 435, 1, state.time * 2);
  ctx.fillStyle = COLORS.hudText;
  ctx.font = `bold 20px ${FONT}`;
  const controls = state.variant === 'A'
    ? 'ARROWS / WASD / MOUSE — steer · grab corn · dodge oven & knives'
    : 'SPACE / ↑ / CLICK — jump · ↓ / S — duck · grab corn · dodge oven & knives';
  ctx.fillText(controls, 640, 505);
  ctx.fillStyle = '#ffb347';
  ctx.font = `bold 28px ${FONT}`;
  ctx.fillText('PRESS SPACE OR CLICK TO RUN', 640, 548);
  if (best > 0) {
    ctx.fillStyle = '#d8c49a';
    ctx.font = `18px ${FONT}`;
    ctx.fillText(`Best score: ${best}`, 640, 580);
  }
}

function drawOver(ctx, state, best) {
  const escaped = state.escaped;
  panel(ctx, 240, 130, 800, 460);
  ctx.textAlign = 'center';
  if (escaped) {
    drawForestGate(ctx, 840, 400, 0.75, state.time);
    drawTurkey(ctx, 470, 425, 1.2, state.phase, 1);
    ctx.fillStyle = '#7dd069';
    ctx.font = `bold 72px ${FONT}`;
    ctx.fillText('ESCAPED!', 640, 215);
    ctx.fillStyle = COLORS.hudText;
    ctx.font = `24px ${FONT}`;
    ctx.fillText('You made it to the Forest Gate. No turkey dinner tonight!', 640, 470);
  } else {
    drawFarmer(ctx, 560, 380, 1.3, 0);
    drawTurkey(ctx, 700, 400, 1, 0, -1);
    ctx.fillStyle = COLORS.danger;
    ctx.font = `bold 72px ${FONT}`;
    const title = state.cause === 'roasted' ? 'ROASTED!' : state.cause === 'carved' ? 'CARVED!' : state.cause === 'tripped' ? 'TRIPPED!' : 'CAUGHT!';
    ctx.fillText(title, 640, 230);
    ctx.fillStyle = COLORS.hudText;
    ctx.font = `24px ${FONT}`;
    const line = state.cause === 'roasted'
      ? 'The oven got you. The farmer is already preheating for next year.'
      : state.cause === 'carved'
        ? 'The carving knife found you. Dinner is served — almost.'
        : state.cause === 'tripped'
          ? 'You tripped on a fence. The farmer did not wait around.'
          : 'The farmer caught you. The dinner bell was already ringing.';
    ctx.fillText(line, 640, 470);
  }
  ctx.fillStyle = COLORS.hudText;
  ctx.font = `bold 26px ${FONT}`;
  ctx.fillText(`SCORE ${state.score}   ·   DISTANCE ${Math.floor(state.distanceM)} m   ·   BEST ${Math.max(best, state.score)}`, 640, 520);
  ctx.fillStyle = '#ffb347';
  ctx.font = `bold 26px ${FONT}`;
  ctx.fillText('PRESS SPACE OR CLICK TO RUN AGAIN', 640, 560);
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  return {
    draw(state, screen, best) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      const scale = Math.min(canvas.width / VIEW_W, canvas.height / VIEW_H);
      const ox = (canvas.width - VIEW_W * scale) / 2;
      const oy = (canvas.height - VIEW_H * scale) / 2;
      ctx.setTransform(scale, 0, 0, scale, ox, oy);
      if (state.variant === 'A') drawWorldA(ctx, state);
      else drawWorldB(ctx, state);
      if (screen === SCREEN_PLAY || screen === SCREEN_PAUSED) drawHud(ctx, state);
      if (screen === SCREEN_TITLE) drawTitle(ctx, state, best);
      else if (screen === SCREEN_OVER) drawOver(ctx, state, best);
      else if (screen === SCREEN_PAUSED) {
        panel(ctx, 440, 280, 400, 140);
        ctx.textAlign = 'center';
        ctx.fillStyle = COLORS.hudText;
        ctx.font = `bold 40px ${FONT}`;
        ctx.fillText('PAUSED', 640, 340);
        ctx.font = `20px ${FONT}`;
        ctx.fillText('P — resume', 640, 380);
      }
    },
  };
}
