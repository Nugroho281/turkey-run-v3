// Variant A — top-down farmyard dash (the primary variant). The turkey sprints
// right across a scrolling farmyard; the player steers it up/down/left/right
// (keys or mouse) around ovens and flying carving knives while the farmer closes
// in from behind. Distance to the Forest Gate is the run's life: corn pushes the
// farmer back, hits pull him closer, and at 900 m the turkey is free.
// No browser in here: pure state + fixed-step logic, driven by Node tests too.
import { ACTS, LIVES, PX_PER_M, STEP, TOTAL_DISTANCE_M, VIEW_H, VIEW_W, actAt } from './config.js';
import { createRandom } from './random.js';

export const EVENT_HIT = 1;
export const EVENT_CORN = 2;
export const EVENT_SHIELD = 4;
export const EVENT_OVER = 8;
export const EVENT_ACT = 16;

export const TURKEY_X = 360; // screen x of the turkey; the world scrolls past it
const TURKEY_W = 64;
const TURKEY_H = 52;
const MOVE_SPEED = 380; // px/s steering
const SCROLL_SPEED = 150; // px/s world scroll
const OVEN_W = 92;
const OVEN_H = 78;
const KNIFE_W = 88;
const KNIFE_H = 16;
const INVULN_TIME = 1.2;

function aabb(ax, ay, aw, ah, bx, by, bw, bh) {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

export function createWorldA(rngSeed = 1) {
  let rng = createRandom(rngSeed);
  const state = {
    variant: 'A',
    distanceM: 0,
    score: 0,
    lives: LIVES,
    shield: false,
    farmerGap: 280,
    act: 0,
    time: 0,
    turkey: { x: TURKEY_X, y: VIEW_H / 2, vx: 0, vy: 0 },
    farmer: { x: TURKEY_X - 280, y: VIEW_H / 2 },
    ovens: [],
    knives: [],
    corns: [],
    gravy: [],
    decor: [],
    invuln: 0,
    over: false,
    escaped: false,
    cause: '',
    cameraX: 0,
    knifeTimer: 1.2,
    cornTimer: 0.4,
    gravyTimer: 9,
    ovenTimer: 0,
    phase: 0,
    flash: 0,
  };

  function spawnOven() {
    const act = ACTS[state.act];
    const wx = state.cameraX + VIEW_W + 120 + rng.range(0, 200);
    // Keep ovens from stacking on each other (two "HOT!" boxes in one frame
    // reads as a glitch): retry the lane until it is clear of other ovens.
    let y = rng.range(120, VIEW_H - 160);
    for (let tries = 0; tries < 4; tries += 1) {
      const clash = state.ovens.some((o) => Math.abs(o.wx - wx) < 320 && Math.abs(o.y - y) < 170);
      if (!clash) break;
      y = rng.range(120, VIEW_H - 160);
    }
    state.ovens.push({ wx, y, w: OVEN_W, h: OVEN_H, drift: state.act === 2 ? rng.range(-40, 40) : 0, baseY: y });
    void act;
  }

  function spawnKnife() {
    const act = ACTS[state.act];
    const fromTop = state.act >= 1 && rng.next() < 0.35;
    if (fromTop) {
      state.knives.push({
        wx: state.cameraX + rng.range(VIEW_W * 0.5, VIEW_W + 100),
        y: -30, vy: act.knifeSpeed * rng.range(0.9, 1.2), vx: -act.knifeSpeed * 0.55,
        angle: Math.PI / 2, spin: 0, kind: 'fall',
      });
    } else {
      state.knives.push({
        wx: state.cameraX + VIEW_W + 60,
        y: rng.range(100, VIEW_H - 120),
        vy: rng.range(-40, 40), vx: -act.knifeSpeed * rng.range(0.9, 1.15),
        angle: 0, spin: rng.range(-1.5, 1.5), kind: 'fly',
      });
    }
  }

  function spawnCornLine() {
    const n = 4 + rng.int(0, 2);
    // Half the lines drop in the turkey's own lane, so corn is a reward for
    // running well, not a detour into the knives.
    const nearTurkey = rng.next() < 0.5;
    const baseY = nearTurkey
      ? Math.min(VIEW_H - 180, Math.max(140, state.turkey.y + rng.range(-120, 120)))
      : rng.range(140, VIEW_H - 180);
    const startX = state.cameraX + VIEW_W + 80;
    for (let i = 0; i < n; i += 1) {
      state.corns.push({ wx: startX + i * 46, y: baseY + Math.sin(i * 0.9) * 26, taken: false });
    }
  }

  function spawnGravy() {
    state.gravy.push({ wx: state.cameraX + VIEW_W + 100, y: rng.range(160, VIEW_H - 200), taken: false });
  }

  function reset() {
    rng = createRandom(rngSeed);
    state.distanceM = 0;
    state.score = 0;
    state.lives = LIVES;
    state.shield = false;
    state.farmerGap = 280;
    state.act = 0;
    state.time = 0;
    state.turkey.x = TURKEY_X;
    state.turkey.y = VIEW_H / 2;
    state.farmer.x = TURKEY_X - 280;
    state.farmer.y = VIEW_H / 2;
    state.ovens = [];
    state.knives = [];
    state.corns = [];
    state.gravy = [];
    state.decor = [];
    state.invuln = 0;
    state.over = false;
    state.escaped = false;
    state.cause = '';
    state.cameraX = 0;
    state.knifeTimer = 1.2;
    state.cornTimer = 0.4;
    state.gravyTimer = 9;
    state.ovenTimer = 0.5;
    state.phase = 0;
    state.flash = 0;
    state.cornPoints = 0;
    // Decorative fence posts + corn stalks scattered ahead, purely visual.
    for (let i = 0; i < 40; i += 1) {
      state.decor.push({ wx: i * 320 + rng.range(0, 200), y: rng.range(60, VIEW_H - 40), kind: rng.pick(['fence', 'stalk', 'hay']) });
    }
    spawnOven();
    spawnCornLine();
  }

  function applyHit(kind) {
    if (state.invuln > 0 || state.over) return 0;
    if (state.shield) {
      state.shield = false;
      state.invuln = INVULN_TIME;
      state.flash = 0.4;
      return EVENT_SHIELD;
    }
    state.lives -= 1;
    state.invuln = INVULN_TIME;
    state.flash = 0.5;
    state.farmerGap -= 55;
    if (state.lives <= 0) {
      state.over = true;
      state.escaped = false;
      state.cause = kind === 'oven' ? 'roasted' : 'carved';
      return EVENT_HIT | EVENT_OVER;
    }
    return EVENT_HIT;
  }

  /** Advance the world one fixed step. `input` = { dx, dy } in [-1, 1]. */
  function step(dt, input, attract = false) {
    if (state.over) return 0;
    state.time += dt;
    state.phase += dt * 11;
    if (state.invuln > 0) state.invuln -= dt;
    if (state.flash > 0) state.flash -= dt;
    const act = ACTS[state.act];

    // Steering: title attract mode drifts gently; play uses the player's input.
    const ix = attract ? Math.sin(state.time * 0.7) * 0.25 : (input?.dx ?? 0);
    const iy = attract ? Math.cos(state.time * 0.5) * 0.35 : (input?.dy ?? 0);
    state.turkey.x = Math.min(VIEW_W - 90, Math.max(120, state.turkey.x + ix * MOVE_SPEED * dt));
    state.turkey.y = Math.min(VIEW_H - 60, Math.max(90, state.turkey.y + iy * MOVE_SPEED * dt));

    // The world scrolls; distance is the score's backbone.
    const scroll = SCROLL_SPEED * dt;
    state.cameraX += scroll;
    state.distanceM += scroll / PX_PER_M;
    state.score = Math.floor(state.distanceM) + state.cornPoints;
    const newAct = actAt(state.distanceM);
    let events = 0;
    if (newAct !== state.act) {
      state.act = newAct;
      events |= EVENT_ACT;
    }

    // The farmer never stops: he closes in unless corn pushes him back. A
    // turkey that just stands there is caught in ~12 s — sooner than the 14 s
    // run — so doing nothing is never enough.
    state.farmerGap -= act.farmerSpeed * 0.7 * dt;
    state.farmerGap = Math.min(340, state.farmerGap);
    state.farmer.x = state.turkey.x - state.farmerGap;
    state.farmer.y += (state.turkey.y - state.farmer.y) * Math.min(1, dt * 1.6);
    if (state.farmerGap <= 0) {
      state.over = true;
      state.escaped = false;
      state.cause = 'caught';
      return events | EVENT_OVER;
    }

    // Spawning ahead of the camera.
    state.knifeTimer -= dt;
    if (state.knifeTimer <= 0) {
      spawnKnife();
      if (state.act >= 1) spawnKnife();
      state.knifeTimer = act.knifeEvery * rng.range(0.85, 1.15);
    }
    state.cornTimer -= dt;
    if (state.cornTimer <= 0) { spawnCornLine(); state.cornTimer = rng.range(1.2, 2.0); }
    state.gravyTimer -= dt;
    if (state.gravyTimer <= 0) { spawnGravy(); state.gravyTimer = rng.range(14, 20); }
    state.ovenTimer -= dt;
    if (state.ovenTimer <= 0) {
      if (state.ovens.filter((o) => o.wx > state.cameraX).length < act.ovenCount + 1) spawnOven();
      state.ovenTimer = rng.range(2.5, 4);
    }

    // Move knives; cull what passed behind.
    const tx = state.turkey.x - TURKEY_W / 2;
    const ty = state.turkey.y - TURKEY_H / 2;
    for (const k of state.knives) {
      k.wx += k.vx * dt;
      k.y += k.vy * dt;
      k.angle += k.spin * dt;
      const kx = k.wx - state.cameraX;
      if (aabb(tx, ty, TURKEY_W, TURKEY_H, kx - KNIFE_W / 2, k.y - KNIFE_H / 2, KNIFE_W, KNIFE_H)) {
        events |= applyHit('knife');
      }
    }
    state.knives = state.knives.filter((k) => k.wx > state.cameraX - 200 && k.y < VIEW_H + 60);

    // Ovens: hot rectangles; act 3 ovens drift up and down.
    for (const o of state.ovens) {
      if (o.drift !== 0) o.y = o.baseY + Math.sin(state.time * 0.9 + o.wx * 0.01) * 60;
      const ox = o.wx - state.cameraX;
      if (aabb(tx, ty, TURKEY_W, TURKEY_H, ox - OVEN_W / 2, o.y - OVEN_H / 2, OVEN_W, OVEN_H)) {
        events |= applyHit('oven');
      }
    }
    state.ovens = state.ovens.filter((o) => o.wx > state.cameraX - 200);

    // Corn: +25 score and the farmer falls back.
    for (const c of state.corns) {
      if (c.taken) continue;
      const cx = c.wx - state.cameraX;
      if (Math.abs(cx - state.turkey.x) < 46 && Math.abs(c.y - state.turkey.y) < 46) {
        c.taken = true;
        state.cornPoints += 25;
        state.score = Math.floor(state.distanceM) + state.cornPoints;
        state.farmerGap = Math.min(340, state.farmerGap + 30);
        events |= EVENT_CORN;
      }
    }
    state.corns = state.corns.filter((c) => !c.taken && c.wx > state.cameraX - 100);

    // Gravy boat: one free hit.
    for (const g of state.gravy) {
      if (g.taken) continue;
      const gx = g.wx - state.cameraX;
      if (Math.abs(gx - state.turkey.x) < 50 && Math.abs(g.y - state.turkey.y) < 50) {
        g.taken = true;
        state.shield = true;
        events |= EVENT_SHIELD;
      }
    }
    state.gravy = state.gravy.filter((g) => !g.taken && g.wx > state.cameraX - 100);

    // Escaped: the Forest Gate.
    if (state.distanceM >= TOTAL_DISTANCE_M) {
      state.over = true;
      state.escaped = true;
      state.cause = 'escaped';
      return events | EVENT_OVER;
    }
    return events;
  }

  reset();
  return { state, reset, step };
}

// Score helper: distance points plus corn already banked into state.score.
export { STEP };
