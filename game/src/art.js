// Every sprite in TURKEY RUN, drawn in code — no image files. One coherent
// autumn-dusk palette: the turkey is big, brown-orange and unmistakable; the
// farmer wears blue overalls and a straw hat and carries a net; the oven glows;
// the carving knife glints. All functions take a canvas 2D context.
import { COLORS } from './config.js';

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

/** The hero: a plump turkey, mid-stride, tail fanned. `phase` animates the legs. */
export function drawTurkey(ctx, x, y, s, phase, facing = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing * s, s);
  const legSwing = Math.sin(phase) * 7;
  // Tail fan: five feathers.
  ctx.fillStyle = COLORS.turkeyTail;
  for (let i = -2; i <= 2; i += 1) {
    ctx.save();
    ctx.translate(-26, -6);
    ctx.rotate(i * 0.32 - 0.15);
    ctx.beginPath();
    ctx.ellipse(-14, 0, 20, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#a34d1c';
    ctx.beginPath();
    ctx.ellipse(-30, 0, 6, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = COLORS.turkeyTail;
    ctx.restore();
  }
  // Legs, running.
  ctx.strokeStyle = '#e8a34c';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-4, 16); ctx.lineTo(-4 + legSwing, 30);
  ctx.moveTo(6, 16); ctx.lineTo(6 - legSwing, 30);
  ctx.stroke();
  // Body.
  ctx.fillStyle = COLORS.turkeyBody;
  ellipse(ctx, 0, 0, 30, 24);
  // Wing.
  ctx.fillStyle = COLORS.turkeyWing;
  ctx.beginPath();
  ctx.ellipse(-4, -2, 20, 13, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#5a3a1a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-20, -8); ctx.lineTo(8, 2);
  ctx.moveTo(-18, -2); ctx.lineTo(10, 8);
  ctx.stroke();
  // Neck + head.
  ctx.fillStyle = COLORS.turkeyHead;
  ctx.beginPath();
  ctx.ellipse(22, -26, 9, 16, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ellipse(ctx, 28, -40, 11, 10);
  // Beak.
  ctx.fillStyle = '#f2a93b';
  ctx.beginPath();
  ctx.moveTo(36, -42); ctx.lineTo(50, -38); ctx.lineTo(36, -34);
  ctx.closePath(); ctx.fill();
  // Wattle.
  ctx.fillStyle = COLORS.turkeyWattle;
  ctx.beginPath();
  ctx.ellipse(34, -32, 4, 8, 0.3, 0, Math.PI * 2);
  ctx.fill();
  // Eye: wide, panicked.
  ctx.fillStyle = '#fff';
  ellipse(ctx, 30, -43, 4.5, 5);
  ctx.fillStyle = '#111';
  ellipse(ctx, 31.5, -43, 2.2, 2.6);
  // Sweat drop of panic.
  ctx.fillStyle = '#bfe3ff';
  ctx.beginPath();
  ctx.ellipse(18, -52, 3, 5, 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** The farmer: blue overalls, straw hat, butterfly net raised, boots pounding. */
export function drawFarmer(ctx, x, y, s, phase) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  const legSwing = Math.sin(phase) * 8;
  // Net held high behind him.
  ctx.strokeStyle = '#8a6d3b';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-14, -58); ctx.lineTo(-38, -96);
  ctx.stroke();
  ctx.strokeStyle = '#d9d9d9';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(-44, -102, 18, 14, -0.5, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.beginPath();
  ctx.moveTo(-58, -108); ctx.lineTo(-32, -96);
  ctx.moveTo(-52, -92); ctx.lineTo(-36, -110);
  ctx.stroke();
  // Legs.
  ctx.strokeStyle = '#1d2f42';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, 8); ctx.lineTo(-6 + legSwing, 30);
  ctx.moveTo(6, 8); ctx.lineTo(6 - legSwing, 30);
  ctx.stroke();
  // Overalls body.
  ctx.fillStyle = COLORS.farmerOveralls;
  ctx.fillRect(-14, -34, 28, 44);
  ctx.fillStyle = COLORS.farmerShirt;
  ctx.fillRect(-14, -34, 28, 14);
  ctx.fillStyle = '#c9a227';
  ctx.fillRect(-14, -20, 28, 3);
  // Arms: one pumping, one holding the net.
  ctx.strokeStyle = COLORS.farmerShirt;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(10, -28); ctx.lineTo(24, -8 - legSwing * 0.5);
  ctx.moveTo(-12, -30); ctx.lineTo(-16, -56);
  ctx.stroke();
  // Head + hat.
  ctx.fillStyle = COLORS.farmerSkin;
  ellipse(ctx, 0, -46, 12, 12);
  ctx.fillStyle = COLORS.farmerHat;
  ctx.beginPath();
  ctx.ellipse(0, -54, 20, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-11, -66, 22, 12);
  ctx.fillStyle = '#8a6d3b';
  ctx.fillRect(-11, -57, 22, 3);
  // Angry eyes + moustache.
  ctx.fillStyle = '#111';
  ellipse(ctx, 5, -48, 2, 2.4);
  ellipse(ctx, 11, -48, 2, 2.4);
  ctx.strokeStyle = '#5a3a1a';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(2, -38); ctx.lineTo(12, -38);
  ctx.stroke();
  ctx.restore();
}

/** The oven: a black range with a glowing door and licking flames. `heat` flickers. */
export function drawOven(ctx, x, y, s, heat) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  // Heat halo.
  const glow = ctx.createRadialGradient(0, -10, 8, 0, -10, 90);
  glow.addColorStop(0, 'rgba(255,122,26,0.55)');
  glow.addColorStop(1, 'rgba(255,122,26,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, -10, 90, 0, Math.PI * 2);
  ctx.fill();
  // Body.
  ctx.fillStyle = COLORS.ovenBody;
  ctx.fillRect(-46, -78, 92, 78);
  ctx.fillStyle = '#2a2a32';
  ctx.fillRect(-46, -78, 92, 10);
  // Dials.
  ctx.fillStyle = '#cfd6e0';
  for (let i = 0; i < 3; i += 1) { ellipse(ctx, -28 + i * 28, -70, 5, 5); }
  // Glowing door.
  const flicker = 0.75 + 0.25 * Math.sin(heat * 9) * Math.sin(heat * 5.3);
  ctx.fillStyle = `rgba(255,${Math.floor(140 + 60 * flicker)},26,${0.85 * flicker + 0.15})`;
  ctx.fillRect(-36, -56, 72, 46);
  ctx.strokeStyle = '#1c1c22';
  ctx.lineWidth = 4;
  ctx.strokeRect(-36, -56, 72, 46);
  // Flames.
  ctx.fillStyle = COLORS.ovenFire;
  for (let i = 0; i < 3; i += 1) {
    const fx = -22 + i * 22;
    const fh = 12 + 6 * Math.sin(heat * 11 + i * 2.1);
    ctx.beginPath();
    ctx.moveTo(fx - 8, -12);
    ctx.quadraticCurveTo(fx, -12 - fh, fx + 8, -12);
    ctx.closePath();
    ctx.fill();
  }
  // "HOT!" warning on its own red plate above the body, so the label reads at
  // a glance and never drowns in the heat halo or whatever stands behind it.
  ctx.fillStyle = '#b3231b';
  ctx.beginPath();
  ctx.roundRect(-27, -102, 54, 20, 5);
  ctx.fill();
  ctx.strokeStyle = '#ffd9a8';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HOT!', 0, -88);
  ctx.restore();
}

/** The dinner bell: a brass bell on a farmyard post with a little wooden sign.
 * It rings when dinner is served — the sound the turkey is running from.
 * `t` swings the bell gently. Drawn at the ground line (y = post base). */
export function drawBellPost(ctx, x, y, s, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  // Post + crossbar.
  ctx.fillStyle = '#6b4a26';
  ctx.fillRect(-5, -118, 10, 118);
  ctx.fillRect(-34, -118, 68, 9);
  ctx.fillRect(-30, -14, 60, 6);
  // Rope from the crossbar to the bell.
  const swing = Math.sin(t * 2.2) * 0.07;
  ctx.strokeStyle = '#c9a227';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(0, -109);
  ctx.lineTo(Math.sin(swing) * 14, -96);
  ctx.stroke();
  // The bell: dome, skirt, clapper.
  ctx.save();
  ctx.translate(0, -96);
  ctx.rotate(swing);
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.moveTo(0, -16);
  ctx.quadraticCurveTo(13, -14, 14, 2);
  ctx.quadraticCurveTo(15, 10, 19, 14);
  ctx.lineTo(-19, 14);
  ctx.quadraticCurveTo(-15, 10, -14, 2);
  ctx.quadraticCurveTo(-13, -14, 0, -16);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#b57f26';
  ctx.fillRect(-19, 11, 38, 4);
  ctx.fillStyle = '#8a5f16';
  ellipse(ctx, 0, 19, 4, 4);
  ctx.fillStyle = 'rgba(255,240,200,0.75)';
  ctx.beginPath();
  ctx.ellipse(-6, -6, 3.5, 7, 0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Sign on the post, so the bell names itself in a screenshot.
  ctx.fillStyle = '#3a2a12';
  ctx.fillRect(-37, -58, 74, 24);
  ctx.strokeStyle = '#c9a227';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(-37, -58, 74, 24);
  ctx.fillStyle = '#ffe9b8';
  ctx.font = 'bold 11px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('DINNER', 0, -43);
  ctx.restore();
}

/** A pulsing warning chevron for the screen edge: something sharp is about
 * to fly in from here. `rot` turns the point (0 = right, PI = left, PI/2 =
 * down). Pure telegraph — drawn by the renderer, not the world. */
export function drawWarningChevron(ctx, x, y, t, rot = 0) {
  const pulse = 0.55 + 0.45 * Math.sin(t * 10);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#ff5340';
  ctx.beginPath();
  ctx.moveTo(10, 0);
  ctx.lineTo(-8, -13);
  ctx.lineTo(-2, 0);
  ctx.lineTo(-8, 13);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** The carving knife: long blade, dark handle, glinting edge. `angle` = flight tilt. */
export function drawKnife(ctx, x, y, s, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(s, s);
  ctx.fillStyle = COLORS.knifeBlade;
  ctx.beginPath();
  ctx.moveTo(0, -7);
  ctx.lineTo(52, -4);
  ctx.lineTo(62, 0);
  ctx.lineTo(52, 4);
  ctx.lineTo(0, 7);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#9aa5b1';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(4, 5); ctx.lineTo(52, 2);
  ctx.stroke();
  // Glint.
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.beginPath();
  ctx.moveTo(18, -5); ctx.lineTo(30, -5); ctx.lineTo(24, 2); ctx.lineTo(14, 2);
  ctx.closePath();
  ctx.fill();
  // Handle.
  ctx.fillStyle = COLORS.knifeHandle;
  ctx.beginPath();
  ctx.roundRect(-26, -8, 28, 16, 6);
  ctx.fill();
  ctx.fillStyle = '#d9d9d9';
  ellipse(ctx, -20, 0, 2.5, 2.5);
  ellipse(ctx, -8, 0, 2.5, 2.5);
  ctx.restore();
}

/** A corn cob pickup, golden with green husk. */
export function drawCorn(ctx, x, y, s, bob) {
  ctx.save();
  ctx.translate(x, y + Math.sin(bob) * 3);
  ctx.scale(s, s);
  ctx.fillStyle = '#3f6b1e';
  ctx.beginPath();
  ctx.moveTo(-8, 14); ctx.lineTo(-16, 26); ctx.lineTo(-2, 20);
  ctx.moveTo(8, 14); ctx.lineTo(16, 26); ctx.lineTo(2, 20);
  ctx.fill();
  ctx.fillStyle = COLORS.cornGold;
  ctx.beginPath();
  ctx.ellipse(0, 0, 11, 17, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d9a92c';
  ctx.lineWidth = 1.5;
  for (let r = -2; r <= 2; r += 1) {
    ctx.beginPath();
    ctx.ellipse(0, r * 6, 9 - Math.abs(r) * 2, 2.5, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

/** The gravy boat: a one-hit shield pickup, cream-coloured with a golden pour. */
export function drawGravyBoat(ctx, x, y, s, bob) {
  ctx.save();
  ctx.translate(x, y + Math.sin(bob) * 3);
  ctx.scale(s, s);
  ctx.fillStyle = COLORS.gravy;
  ctx.beginPath();
  ctx.moveTo(-20, -4);
  ctx.quadraticCurveTo(-22, 12, 0, 14);
  ctx.quadraticCurveTo(22, 12, 20, -4);
  ctx.quadraticCurveTo(10, -10, 0, -8);
  ctx.quadraticCurveTo(-10, -10, -20, -4);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#c9a227';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Spout + handle.
  ctx.fillStyle = COLORS.gravy;
  ctx.beginPath();
  ctx.moveTo(18, -6); ctx.lineTo(30, -14); ctx.lineTo(28, -2);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#c9a227';
  ctx.beginPath();
  ctx.arc(-20, 2, 7, Math.PI * 0.5, Math.PI * 1.5);
  ctx.stroke();
  ctx.fillStyle = '#e8b23a';
  ctx.font = 'bold 11px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('GRAVY', 0, 6);
  ctx.restore();
}

/** A wooden fence, for the side-view runner and the yard edge. */
export function drawFence(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = '#8a6a3f';
  ctx.fillRect(-30, -34, 60, 6);
  ctx.fillRect(-30, -18, 60, 6);
  ctx.fillStyle = '#a07d4a';
  ctx.fillRect(-26, -44, 8, 44);
  ctx.fillRect(18, -44, 8, 44);
  ctx.restore();
}

/** A red barn, far background. */
export function drawBarn(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = '#8e2f26';
  ctx.fillRect(-90, -120, 180, 120);
  ctx.beginPath();
  ctx.moveTo(-100, -120); ctx.lineTo(0, -180); ctx.lineTo(100, -120);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#e8e0c8';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-90, -120); ctx.lineTo(0, -180); ctx.lineTo(90, -120);
  ctx.stroke();
  ctx.fillStyle = '#5e1f18';
  ctx.fillRect(-30, -70, 60, 70);
  ctx.strokeStyle = '#e8e0c8';
  ctx.lineWidth = 4;
  ctx.strokeRect(-30, -70, 60, 70);
  ctx.beginPath();
  ctx.moveTo(-30, -70); ctx.lineTo(30, 0);
  ctx.moveTo(30, -70); ctx.lineTo(-30, 0);
  ctx.stroke();
  ctx.fillStyle = '#e8e0c8';
  ctx.fillRect(-14, -160, 28, 24);
  ctx.restore();
}

/** A corn stalk for the cornfield act. */
export function drawCornStalk(ctx, x, y, s, sway) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.sin(sway) * 0.05);
  ctx.scale(s, s);
  ctx.strokeStyle = COLORS.cornLeaf;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, 0); ctx.lineTo(0, -90);
  ctx.stroke();
  ctx.fillStyle = '#5d8a2e';
  ctx.beginPath();
  ctx.moveTo(0, -30); ctx.quadraticCurveTo(-26, -50, -34, -78); ctx.quadraticCurveTo(-12, -62, 0, -48);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(0, -50); ctx.quadraticCurveTo(26, -70, 34, -96); ctx.quadraticCurveTo(12, -80, 0, -66);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = COLORS.cornGold;
  ctx.beginPath();
  ctx.ellipse(6, -62, 6, 14, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** A pine tree for the forest edge. */
export function drawTree(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = '#5a3a1a';
  ctx.fillRect(-6, -30, 12, 30);
  ctx.fillStyle = '#2e5d23';
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.moveTo(-34 + i * 7, -20 - i * 26);
    ctx.lineTo(0, -70 - i * 26);
    ctx.lineTo(34 - i * 7, -20 - i * 26);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

/** The Forest Gate: two posts, a vine arch and a "FREEDOM" sign — the finish line. */
export function drawForestGate(ctx, x, y, s, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  const shimmer = 0.6 + 0.4 * Math.sin(t * 3);
  ctx.fillStyle = '#6b4a26';
  ctx.fillRect(-70, -190, 16, 190);
  ctx.fillRect(54, -190, 16, 190);
  ctx.strokeStyle = '#2e5d23';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(0, -190, 62, Math.PI, 0);
  ctx.stroke();
  ctx.fillStyle = '#3f7a2e';
  for (let i = 0; i < 5; i += 1) {
    ellipse(ctx, -56 + i * 28, -196 - Math.sin(i * 1.3) * 8, 12, 8);
  }
  ctx.fillStyle = `rgba(255,240,180,${0.5 + 0.5 * shimmer})`;
  ctx.beginPath();
  ctx.ellipse(0, -95, 52, 90, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2a12';
  ctx.fillRect(-58, -150, 116, 30);
  ctx.fillStyle = '#ffe9b8';
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('FREEDOM', 0, -129);
  ctx.restore();
}
