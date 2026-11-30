// breathing.js — the closing breathing cue: slow breaths in and out,
// three times, then goodnight. No input, no rush; the cue simply plays.

import { BREATH_CYCLES, BREATH_IN_SECONDS, BREATH_OUT_SECONDS } from './config.js';

export function createBreathing() {
  return {
    active: false,
    done: false,
    // Seconds since the cue began.
    elapsed: 0,
    // 0-based breath number.
    cycle: 0,
    // 'in' or 'out'.
    phase: 'in',
    // Seconds into the current phase.
    phaseElapsed: 0,
    // 0..1 swell of the breath circle: grows on the in-breath, shrinks out.
    swell: 0,
  };
}

export function startBreathing(breathing) {
  breathing.active = true;
  breathing.done = false;
  breathing.elapsed = 0;
  breathing.cycle = 0;
  breathing.phase = 'in';
  breathing.phaseElapsed = 0;
  breathing.swell = 0;
}

// Advance the cue by dt seconds. Returns true on the frame it finishes.
export function updateBreathing(breathing, dt) {
  if (!breathing.active || breathing.done) return false;
  breathing.elapsed += dt;
  breathing.phaseElapsed += dt;
  const phaseLength = breathing.phase === 'in' ? BREATH_IN_SECONDS : BREATH_OUT_SECONDS;
  const progress = Math.min(1, breathing.phaseElapsed / phaseLength);
  if (breathing.phase === 'in') {
    breathing.swell = smooth(progress);
  } else {
    breathing.swell = 1 - smooth(progress);
  }
  if (breathing.phaseElapsed >= phaseLength) {
    breathing.phaseElapsed = 0;
    if (breathing.phase === 'in') {
      breathing.phase = 'out';
    } else {
      breathing.phase = 'in';
      breathing.cycle += 1;
      if (breathing.cycle >= BREATH_CYCLES) {
        breathing.done = true;
        breathing.active = false;
        breathing.swell = 0;
        return true;
      }
    }
  }
  return false;
}

// The words the screen shows right now.
export function breathingLabel(breathing) {
  if (breathing.done) return 'goodnight';
  if (!breathing.active) return '';
  return breathing.phase === 'in' ? 'breathe in' : 'breathe out';
}

// How many breaths are still to come, counting the one in progress.
export function breathsLeft(breathing) {
  if (breathing.done) return 0;
  return Math.max(0, BREATH_CYCLES - breathing.cycle);
}

// Smoothstep easing so the swell never starts or stops abruptly.
function smooth(t) {
  return t * t * (3 - 2 * t);
}
