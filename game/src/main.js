// main.js — wires Moon Rings together: state, the frame loop, and the
// moment the last gap lines up, when the beam passes and the night ends.

import { CANVAS_HEIGHT, CANVAS_WIDTH } from './config.js';
import { createRings, refreshAlignment, settleAligned, updateRingGlow } from './rings.js';
import { createDimmer, setDimTarget, updateDimmer } from './dimmer.js';
import { createBreathing, startBreathing, updateBreathing } from './breathing.js';
import { createHum, fadeHumOut, setHumTarget, updateHum } from './audio.js';
import { drawScene } from './render.js';
import { attachInput, createInput, updateInput } from './input.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('moon-rings');
const ctx = canvas.getContext('2d');

const state = {
  rings: createRings(),
  dimmer: createDimmer(),
  breathing: createBreathing(),
  hum: createHum(),
  // Which ring the player is turning (0 = inner, 2 = outer).
  selected: 1,
  alignedCount: 0,
  beamOn: false,
  // Seconds since the page opened, for star twinkle and soft pulses.
  time: 0,
};

const input = createInput(state);
attachInput(input, canvas);

// A screenshot state (?shot=start|mid|end|breath) jumps straight to a
// fixed moment; a plain visit starts at the bright opening.
const shot = new URLSearchParams(window.location.search).get('shot');
if (shot) applyShot(state, shot);

let lastNow = performance.now();

function frame(now) {
  const dt = Math.min(0.05, (now - lastNow) / 1000);
  lastNow = now;
  state.time += dt;

  updateInput(input, dt);

  const aligned = refreshAlignment(state.rings);
  if (aligned !== state.alignedCount) {
    state.alignedCount = aligned;
    setDimTarget(state.dimmer, aligned);
    setHumTarget(state.hum, aligned);
    if (aligned === state.rings.length) {
      // Every gap lines up: settle the rings, light the beam, and let
      // the breathing cue close the session.
      settleAligned(state.rings);
      state.beamOn = true;
      startBreathing(state.breathing);
      fadeHumOut(state.hum);
    }
  }
  updateRingGlow(state.rings, dt);
  updateDimmer(state.dimmer, dt);
  updateHum(state.hum, dt);
  updateBreathing(state.breathing, dt);

  ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  drawScene(ctx, state, state.time);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
