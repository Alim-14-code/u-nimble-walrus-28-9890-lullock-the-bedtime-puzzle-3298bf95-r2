// rings.js — the three concentric rings: their angles, gaps and alignment.
// Each ring carries one gap; the puzzle is done when every gap points up,
// so the moonbeam can pass through all three to the sleeping moon.

import {
  ALIGN_TOLERANCE,
  GAP_TARGET_ANGLE,
  KEY_TURN_RATE,
  DRAG_STEP_CAP,
  RINGS,
} from './config.js';

// Shortest signed distance between two angles, in (-PI, PI].
export function angleDelta(from, to) {
  let d = (to - from) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d <= -Math.PI) d += Math.PI * 2;
  return d;
}

export function createRings() {
  return RINGS.map((def, index) => ({
    index,
    name: def.name,
    radius: def.radius,
    width: def.width,
    gap: def.gap,
    color: def.color,
    angle: def.startAngle,
    aligned: false,
    // A soft glow that fades in once the ring locks into place.
    glow: 0,
  }));
}

// The gap's centre angle, given the ring's current rotation.
export function gapAngle(ring) {
  return ring.angle + GAP_TARGET_ANGLE;
}

// True when the ring's gap sits close enough to the top to count.
export function isAligned(ring) {
  return Math.abs(angleDelta(gapAngle(ring), GAP_TARGET_ANGLE)) <= ALIGN_TOLERANCE;
}

// Turn a ring by a small step, keeping the motion gentle.
export function turnRing(ring, delta) {
  const capped = Math.max(-DRAG_STEP_CAP, Math.min(DRAG_STEP_CAP, delta));
  ring.angle += capped;
}

export function turnRingByKeys(ring, direction, dt) {
  ring.angle += direction * KEY_TURN_RATE * dt;
}

// Refresh every ring's aligned flag; returns how many are aligned now.
export function refreshAlignment(rings) {
  let count = 0;
  for (const ring of rings) {
    ring.aligned = isAligned(ring);
    if (ring.aligned) count++;
  }
  return count;
}

// Ease each ring's glow toward its target (1 when aligned, 0 otherwise).
export function updateRingGlow(rings, dt) {
  for (const ring of rings) {
    const target = ring.aligned ? 1 : 0;
    const step = Math.min(1, dt * 1.5);
    ring.glow += (target - ring.glow) * step;
  }
}

// Snap an aligned ring's gap exactly to the top, so it rests, never drifts.
export function settleAligned(rings) {
  for (const ring of rings) {
    if (ring.aligned) ring.angle = 0;
  }
}

// The ring whose band a point (canvas coords) falls on, or null.
export function ringAtPoint(rings, x, y, cx, cy) {
  const dist = Math.hypot(x - cx, y - cy);
  let best = null;
  let bestScore = Infinity;
  for (const ring of rings) {
    const off = Math.abs(dist - ring.radius);
    if (off <= ring.width / 2 + 14 && off < bestScore) {
      best = ring;
      bestScore = off;
    }
  }
  return best;
}
