// dimmer.js — the sky's slow dimming, one step per aligned ring.
// Brightness never jumps: the current step eases toward the target step.

import { DIM_EASE_RATE, SKY_STEPS } from './config.js';

export function createDimmer() {
  return {
    // Fractional step, eased toward the aligned count (0 to 3).
    level: 0,
    target: 0,
  };
}

// Point the dimmer at a new aligned count; the easing does the rest.
export function setDimTarget(dimmer, alignedCount) {
  dimmer.target = Math.max(0, Math.min(SKY_STEPS.length - 1, alignedCount));
}

export function updateDimmer(dimmer, dt) {
  const step = Math.min(1, dt * DIM_EASE_RATE);
  dimmer.level += (dimmer.target - dimmer.level) * step;
}

// Interpolate the two sky steps around the current fractional level.
export function currentSky(dimmer) {
  const level = Math.max(0, Math.min(SKY_STEPS.length - 1, dimmer.level));
  const low = Math.floor(level);
  const high = Math.min(SKY_STEPS.length - 1, low + 1);
  const t = level - low;
  const a = SKY_STEPS[low];
  const b = SKY_STEPS[high];
  return {
    skyTop: mixColor(a.skyTop, b.skyTop, t),
    skyBottom: mixColor(a.skyBottom, b.skyBottom, t),
    stars: a.stars + (b.stars - a.stars) * t,
    moon: a.moon + (b.moon - a.moon) * t,
  };
}

// Blend two #rrggbb colours by t (0 = first, 1 = second).
export function mixColor(first, second, t) {
  const fa = parseInt(first.slice(1), 16);
  const fb = parseInt(second.slice(1), 16);
  const r = Math.round(((fa >> 16) & 255) + (((fb >> 16) & 255) - ((fa >> 16) & 255)) * t);
  const g = Math.round(((fa >> 8) & 255) + (((fb >> 8) & 255) - ((fa >> 8) & 255)) * t);
  const b = Math.round((fa & 255) + ((fb & 255) - (fa & 255)) * t);
  return `rgb(${r},${g},${b})`;
}
