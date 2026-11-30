// render.js — every pixel of Moon Rings, drawn on canvas in code:
// the dimming sky, the stars, the sleeping moon, the three rings with
// their gaps, the moonbeam, and the breathing cue. Original art only.

import {
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  CENTER_X,
  CENTER_Y,
  MOON_RADIUS,
  PALETTE,
} from './config.js';
import { gapAngle } from './rings.js';
import { currentSky } from './dimmer.js';
import { breathingLabel, breathsLeft } from './breathing.js';

// Deterministic stars from a small seeded shuffle, so every run and
// every screenshot shows the same quiet sky.
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const STAR_COUNT = 110;
const stars = (() => {
  const rand = mulberry32(20261130);
  const list = [];
  for (let i = 0; i < STAR_COUNT; i++) {
    list.push({
      x: rand() * CANVAS_WIDTH,
      y: rand() * (CANVAS_HEIGHT - 140),
      radius: 0.7 + rand() * 1.6,
      twinkle: rand() * Math.PI * 2,
      speed: 0.2 + rand() * 0.5,
    });
  }
  return list;
})();

export function drawScene(ctx, state, time) {
  const { dimmer, rings, breathing, selected } = state;
  const sky = currentSky(dimmer);
  drawSky(ctx, sky);
  drawStars(ctx, sky.stars, time);
  drawMoon(ctx, sky.moon, state.beamOn, time);
  drawBeam(ctx, state);
  drawRings(ctx, rings, selected, time);
  drawWords(ctx, state);
  if (breathing.active || breathing.done) drawBreathing(ctx, breathing, time);
}

function drawSky(ctx, sky) {
  const gradient = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
  gradient.addColorStop(0, sky.skyTop);
  gradient.addColorStop(1, sky.skyBottom);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
}

function drawStars(ctx, brightness, time) {
  ctx.save();
  for (const star of stars) {
    const twinkle = 0.75 + 0.25 * Math.sin(time * star.speed + star.twinkle);
    ctx.globalAlpha = brightness * twinkle;
    ctx.fillStyle = PALETTE.star;
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawMoon(ctx, glow, beamOn, time) {
  const pulse = beamOn ? 1 + 0.03 * Math.sin(time * 0.8) : 1;
  const radius = MOON_RADIUS * pulse * glow;
  const gradient = ctx.createRadialGradient(
    CENTER_X - 28, CENTER_Y - 30, radius * 0.2,
    CENTER_X, CENTER_Y, radius,
  );
  gradient.addColorStop(0, '#fdf6dd');
  gradient.addColorStop(0.7, '#efe3b8');
  gradient.addColorStop(1, '#d9c48f');
  ctx.save();
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(CENTER_X, CENTER_Y, radius, 0, Math.PI * 2);
  ctx.fill();
  if (beamOn) {
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = '#f4e9c8';
    ctx.beginPath();
    ctx.arc(CENTER_X, CENTER_Y, radius + 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  // The sleeping face: two closed eyes, a small soft mouth, rosy cheeks.
  ctx.strokeStyle = PALETTE.moonFace;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(CENTER_X + side * 34, CENTER_Y - 6, 13, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(CENTER_X, CENTER_Y + 30, 9, Math.PI * 0.15, Math.PI * 0.85);
  ctx.stroke();
  ctx.fillStyle = 'rgba(214, 150, 150, 0.45)';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(CENTER_X + side * 56, CENTER_Y + 16, 11, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawBeam(ctx, state) {
  if (!state.beamOn) return;
  const { breathing } = state;
  const fade = breathing.active || breathing.done ? 0.55 : 1;
  const top = 8;
  const bottom = CENTER_Y - MOON_RADIUS - 4;
  const gradient = ctx.createLinearGradient(0, top, 0, bottom);
  gradient.addColorStop(0, 'rgba(244,233,200,0)');
  gradient.addColorStop(0.5, `rgba(244,233,200,${0.75 * fade})`);
  gradient.addColorStop(1, `rgba(244,233,200,${0.9 * fade})`);
  ctx.save();
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.moveTo(CENTER_X - 7, top);
  ctx.lineTo(CENTER_X + 7, top);
  ctx.lineTo(CENTER_X + 26, bottom);
  ctx.lineTo(CENTER_X - 26, bottom);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawRings(ctx, rings, selected, time) {
  for (const ring of rings) {
    const start = gapAngle(ring) + ring.gap / 2;
    const end = gapAngle(ring) - ring.gap / 2 + Math.PI * 2;
    ctx.save();
    ctx.lineCap = 'round';
    // A faint full track, so the ring's path stays visible even at its gap.
    ctx.strokeStyle = 'rgba(190, 182, 224, 0.16)';
    ctx.lineWidth = ring.width;
    ctx.beginPath();
    ctx.arc(CENTER_X, CENTER_Y, ring.radius, 0, Math.PI * 2);
    ctx.stroke();
    // The ring itself, broken by its gap.
    ctx.strokeStyle = ring.color;
    ctx.globalAlpha = 0.55 + 0.45 * ring.glow;
    ctx.lineWidth = ring.width;
    ctx.beginPath();
    ctx.arc(CENTER_X, CENTER_Y, ring.radius, start, end);
    ctx.stroke();
    // A warm glow once the ring has settled into place.
    if (ring.glow > 0.02) {
      ctx.globalAlpha = ring.glow * 0.5;
      ctx.strokeStyle = '#f4e9c8';
      ctx.lineWidth = ring.width + 10;
      ctx.beginPath();
      ctx.arc(CENTER_X, CENTER_Y, ring.radius, start, end);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    // Small bright markers at the gap's two edges, so the opening is easy to see.
    ctx.fillStyle = '#f4e9c8';
    for (const edge of [gapAngle(ring) - ring.gap / 2, gapAngle(ring) + ring.gap / 2]) {
      ctx.beginPath();
      ctx.arc(
        CENTER_X + Math.cos(edge) * ring.radius,
        CENTER_Y + Math.sin(edge) * ring.radius,
        5, 0, Math.PI * 2,
      );
      ctx.fill();
    }
    // The selected ring gets a soft outer halo and a name tag.
    if (selected === ring.index) {
      ctx.globalAlpha = 0.35 + 0.1 * Math.sin(time * 1.4);
      ctx.strokeStyle = '#e8e4f5';
      ctx.lineWidth = 3;
      ctx.setLineDash([10, 8]);
      ctx.beginPath();
      ctx.arc(CENTER_X, CENTER_Y, ring.radius + ring.width / 2 + 12, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = 1;
      ctx.fillStyle = PALETTE.text;
      ctx.font = 'italic 22px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(`the ${ring.name} ring`, CENTER_X, CENTER_Y + ring.radius + 52);
    }
    ctx.restore();
  }
}

function drawWords(ctx, state) {
  const { rings, alignedCount, breathing } = state;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.text;
  ctx.font = '44px Georgia, serif';
  ctx.fillText('Moon Rings', CENTER_X, 78);
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = 'italic 21px Georgia, serif';
  if (breathing.active || breathing.done) {
    ctx.fillText('the beam has found the moon', CENTER_X, 112);
  } else if (alignedCount === 0) {
    ctx.fillText('turn each ring gently until its gap meets the top', CENTER_X, 112);
  } else if (alignedCount < rings.length) {
    ctx.fillText(`${alignedCount} of ${rings.length} rings rest — the sky dims, the hum quiets`, CENTER_X, 112);
  } else if (state.beamOn) {
    ctx.fillText('all three gaps line up — the moonbeam passes through', CENTER_X, 112);
  } else {
    ctx.fillText('all three gaps line up — the moonbeam passes through', CENTER_X, 112);
  }
  ctx.fillStyle = PALETTE.hint;
  ctx.font = '16px Georgia, serif';
  ctx.fillText('click a ring to choose it · drag around the circle, or hold ← → to turn · Tab moves between rings', CENTER_X, CANVAS_HEIGHT - 24);
  ctx.restore();
}

function drawBreathing(ctx, breathing, time) {
  const label = breathingLabel(breathing);
  const left = breathsLeft(breathing);
  ctx.save();
  // A deep, dark veil over the scene while the cue plays.
  ctx.fillStyle = 'rgba(8, 8, 20, 0.55)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  // The breath circle swells and shrinks with the cue.
  const base = 130;
  const radius = base + breathing.swell * 70;
  const gradient = ctx.createRadialGradient(CENTER_X, 330, radius * 0.2, CENTER_X, 330, radius);
  gradient.addColorStop(0, 'rgba(244,233,200,0.55)');
  gradient.addColorStop(1, 'rgba(244,233,200,0.05)');
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(CENTER_X, 330, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(232,228,245,0.8)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(CENTER_X, 330, radius, 0, Math.PI * 2);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.text;
  if (breathing.done) {
    ctx.font = '64px Georgia, serif';
    ctx.fillText('goodnight', CENTER_X, 350);
    ctx.fillStyle = PALETTE.textDim;
    ctx.font = 'italic 24px Georgia, serif';
    ctx.fillText('the moon is asleep — so are you, soon', CENTER_X, 400);
  } else {
    ctx.font = '58px Georgia, serif';
    ctx.fillText(label, CENTER_X, 350);
    ctx.fillStyle = PALETTE.textDim;
    ctx.font = 'italic 24px Georgia, serif';
    ctx.fillText(
      label === 'breathe in' ? 'slowly, through the nose' : 'slowly, let it all go',
      CENTER_X, 400,
    );
    // Three small dots: one for each breath still to come.
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = i < left ? PALETTE.text : 'rgba(232,228,245,0.25)';
      ctx.beginPath();
      ctx.arc(CENTER_X - 28 + i * 28, 470, 7, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = PALETTE.hint;
    ctx.font = '18px Georgia, serif';
    ctx.fillText('three slow breaths, then sleep', CENTER_X, 530);
  }
  void time;
  ctx.restore();
}
