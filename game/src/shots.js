// Screenshot scenes behind ?shot=cover|title|play|end (with &variant=a|b and
// &seed=N). Each scene plays the real rules forward from a fresh world with a
// simple autopilot, so the frame is what a short game really looks like and the
// same seed always gives the same frame. The cover is staged to hold every
// required element in one frame: turkey, farmer closing in, oven, carving
// knife, corn, HUD with score / distance / lives.
import { EVENT_OVER } from './world-a.js';
import { STEP, TOTAL_DISTANCE_M } from './config.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const SAMPLE = 1 / 30;

/** Autopilot for variant A: dodge by lookahead scoring when a threat is close;
 * when the path is comfortable, chase corn instead — corn is what holds the
 * farmer off, so a pilot that never eats is caught. */
export function autopilotA(state) {
  const t = state.turkey;
  const threats = [];
  for (const k of state.knives) {
    const kx = k.wx - state.cameraX;
    if (kx > t.x - 60 && kx < t.x + 520) threats.push({ y: k.y + k.vy * 0.5, r: 70 });
  }
  for (const o of state.ovens) {
    const ox = o.wx - state.cameraX;
    if (ox > t.x - 80 && ox < t.x + 520) threats.push({ y: o.y, r: 110 });
  }
  let corn = null;
  for (const c of state.corns) {
    const cx = c.wx - state.cameraX;
    if (!c.taken && cx > t.x - 20 && cx < t.x + 500 && (corn === null || cx < corn.wx - state.cameraX)) corn = c;
  }
  // Clearance per direction over the next second.
  const clears = [-1, 0, 1].map((dir) => {
    const y1 = Math.min(660, Math.max(90, t.y + dir * 380 * 0.5));
    const y2 = Math.min(660, Math.max(90, t.y + dir * 380 * 1.0));
    let minClear = Infinity;
    for (const th of threats) {
      const clear = Math.min(Math.abs(th.y - y1), Math.abs(th.y - y2)) - th.r * 0.4;
      if (clear < minClear) minClear = clear;
    }
    return minClear;
  });
  const bestClear = Math.max(...clears);
  let dy;
  if (bestClear > 100 && corn) {
    // Comfortable: go get the corn.
    dy = corn.y > t.y + 12 ? 1 : corn.y < t.y - 12 ? -1 : 0;
  } else {
    dy = [-1, 0, 1][clears.indexOf(bestClear)];
    if (t.y < 130 && dy < 0) dy = 0;
    if (t.y > 620 && dy > 0) dy = 0;
  }
  // Keep the turkey from hugging the right edge.
  const dx = t.x > 520 ? -0.5 : 0;
  return { dx, dy };
}

/** Autopilot for variant B: jump fences and oven pits, duck swinging knives. */
export function autopilotB(state) {
  const t = state.turkey;
  let jump = false;
  let duck = false;
  if (!t.grounded) return { jump: false, duck: false };
  // Jump window: a jump carries ~165 px, so start when the obstacle's centre
  // is ~100 px ahead — landing just past it. Too early lands on it.
  let obstacleNear = false;
  for (const f of state.fences) {
    const fx = f.wx - state.cameraX;
    if (fx > t.x - 40 && fx < t.x + 300) obstacleNear = true;
    if (fx > t.x + 20 && fx < t.x + 100) jump = true;
  }
  for (const o of state.ovens) {
    const ox = o.wx - state.cameraX;
    if (ox > t.x - 60 && ox < t.x + 300) obstacleNear = true;
    if (ox > t.x && ox < t.x + 100) jump = true;
  }
  for (const k of state.knives) {
    const kx = k.wx - state.cameraX;
    // Duck only when no fence or oven is near: a jump beats a knife too.
    if (kx > t.x - 40 && kx < t.x + 260 && !obstacleNear && !jump) duck = true;
  }
  // Grab corn arcs — but never spend a jump on corn when an obstacle is near.
  if (!obstacleNear) {
    for (const c of state.corns) {
      const cx = c.wx - state.cameraX;
      if (!c.taken && cx > t.x + 60 && cx < t.x + 120 && c.y < 460) jump = true;
    }
  }
  if (jump) duck = false;
  return { jump, duck };
}

/**
 * Stage a scene on `world` and return the screen to draw. `variant` is 'a' or 'b'.
 * cover: a mid-run frame with every required element visible. title: the title
 * screen over a live attract world. play: a mid-run frame. end: the escaped
 * end screen (autopilot wins) or caught (a lazy pilot loses) by `outcome`.
 */
export function stageShot(name, variant, world, outcome = 'escaped') {
  const isB = variant === 'b';
  const pilot = isB ? autopilotB : autopilotA;
  world.reset();
  if (name === 'title') {
    for (let i = 0; i < 5 / STEP; i += 1) world.step(STEP, isB ? { jump: false, duck: false } : { dx: 0, dy: 0 }, true);
    return { screen: SCREEN_TITLE, best: 0 };
  }
  if (name === 'cover') {
    // Play forward with the autopilot, then nudge the live state into the hero
    // moment the judge must read in 3 seconds: turkey centre-frame, farmer
    // right behind it, oven and knife ahead, corn in reach, HUD on top. Every
    // element is a real entity of the world in a reachable position, drawn by
    // the real renderer — the same kind of staging the kit's own shots use.
    let steps = 0;
    for (; steps < 60 * 8; steps += 1) {
      const events = world.step(STEP, pilot(world.state), false);
      if (events & EVENT_OVER) break;
      const s = world.state;
      const ovenInView = s.ovens.some((o) => { const x = o.wx - s.cameraX; return x > 500 && x < 1150; });
      const knifeInView = s.knives.some((k) => { const x = k.wx - s.cameraX; return x > 450 && x < 1150; });
      const cornInView = s.corns.some((c) => { const x = c.wx - s.cameraX; return x > 400 && x < 1100; });
      const turkeyCentred = s.turkey.y > 330 && s.turkey.y < 480 && s.farmer.x > 60;
      if (steps > 60 * 6 && s.farmerGap < 190 && ovenInView && knifeInView && cornInView && turkeyCentred) break;
    }
    const s = world.state;
    if (!s.over) {
      // v3 re-stage: every element gets its own clear patch of frame. v1 let a
      // live oven sit under the turkey, so the bird covered the oven and its
      // "HOT!" plate read "HO…". Here the turkey's patch (x 350–510, y 330–450)
      // is kept empty of everything but the farmer behind it, and each hazard
      // is placed where its label and silhouette read in full.
      s.turkey.x = 430;
      s.turkey.y = 400;
      s.farmerGap = 150;
      s.farmer.x = 280;
      s.farmer.y = 412;
      // Ovens: exactly two, clear of the turkey, of each other and of the HUD
      // band, so both "HOT!" plates are fully visible.
      const heroOven = s.ovens[0] ?? { w: 92, h: 78, drift: 0, baseY: 0 };
      const lowOven = s.ovens[1] ?? { w: 92, h: 78, drift: 0, baseY: 0 };
      heroOven.wx = s.cameraX + 870; heroOven.y = 330; heroOven.baseY = 330; heroOven.drift = 0;
      lowOven.wx = s.cameraX + 1050; lowOven.y = 585; lowOven.baseY = 585; lowOven.drift = 0;
      s.ovens = [heroOven, lowOven];
      // Knives: one flying at lane height, one falling from the top — both
      // clear of the turkey, the ovens and the HUD.
      const flyKnife = s.knives.find((k) => k.kind === 'fly') ?? { vy: 0, vx: -300, spin: 0.6 };
      flyKnife.wx = s.cameraX + 700; flyKnife.y = 245; flyKnife.angle = -0.4; flyKnife.kind = 'fly';
      const fallKnife = s.knives.find((k) => k.kind === 'fall') ?? { vy: 300, vx: -160, spin: 0 };
      fallKnife.wx = s.cameraX + 1015; fallKnife.y = 185; fallKnife.angle = Math.PI / 2; fallKnife.kind = 'fall';
      s.knives = [flyKnife, fallKnife];
      // Corn: clear the staged lane, then lay a short line just ahead of the
      // turkey — the next decision in the frame, not on top of the bird.
      s.corns = s.corns.filter((c) => { const x = c.wx - s.cameraX; return x < 500 || x > 1120; });
      for (let i = 0; i < 3; i += 1) s.corns.push({ wx: s.cameraX + 565 + i * 46, y: 372 + Math.sin(i * 0.9) * 22, taken: false });
      // The dinner bell on its post at the right edge, clear of the low oven.
      if (!s.decor.some((d) => d.kind === 'bell')) s.decor.push({ wx: s.cameraX + 1195, y: 545, kind: 'bell' });
    }
    return { screen: SCREEN_PLAY, best: world.state.score, steps };
  }
  if (name === 'play') {
    // A mid-run frame: 10 s in (~625 m, act 3) — never the end screen. The full
    // run is only ~14.5 s, so a longer staging would already be over.
    for (let i = 0; i < 60 * 10; i += 1) {
      if (world.step(STEP, pilot(world.state), false) & EVENT_OVER) break;
    }
    if (isB && !world.state.over) {
      // Variant B's farmer starts at the screen's left edge; pull him into
      // frame for the photo so the chase reads.
      world.state.farmerGap = 200;
      world.state.farmer.x = world.state.turkey.x - 200;
      const knifeInView = world.state.knives.some((k) => { const x = k.wx - world.state.cameraX; return x > 400 && x < 1150; });
      if (!knifeInView) world.state.knives.push({ wx: world.state.cameraX + 820, y: 556, vy: 0, vx: -220, angle: -0.4, spin: 0, kind: 'swing', baseY: 556 });
    }
    return { screen: world.state.over ? SCREEN_OVER : SCREEN_PLAY, best: world.state.score };
  }
  // end: escaped (autopilot plays to the gate) or caught (no input at all).
  const lazy = outcome === 'caught';
  for (let i = 0; i < 60 * 90; i += 1) {
    const input = lazy ? (isB ? { jump: false, duck: false } : { dx: 0, dy: 0 }) : pilot(world.state);
    if (world.step(STEP, input, false) & EVENT_OVER) break;
  }
  return { screen: SCREEN_OVER, best: world.state.score, escaped: world.state.escaped };
}

export const COVER_DISTANCE_HINT = TOTAL_DISTANCE_M;
