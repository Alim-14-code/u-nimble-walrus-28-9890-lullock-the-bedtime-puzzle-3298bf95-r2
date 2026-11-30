// shots.js — deterministic screenshot states, chosen by the URL query
// ?shot=start | mid | end | breath. Each one sets the rings, the dimmer
// and the breathing cue to a fixed moment, so a screenshot is repeatable.

import { BREATH_CYCLES } from './config.js';
import { refreshAlignment, settleAligned } from './rings.js';
import { setDimTarget } from './dimmer.js';
import { setHumTarget } from './audio.js';

export function applyShot(state, shot) {
  const { rings, dimmer, breathing, hum } = state;
  switch (shot) {
    case 'start': {
      // Bright opening: no ring aligned, sky at its lightest.
      state.selected = 1;
      state.beamOn = false;
      applyAlignment(state, 0);
      break;
    }
    case 'mid': {
      // One ring settled, the sky one step dimmer, the hum one step quieter.
      rings[0].angle = 0;
      rings[1].angle = -1.1;
      rings[2].angle = 0.9;
      state.selected = 2;
      state.beamOn = false;
      applyAlignment(state, 1);
      break;
    }
    case 'end': {
      // All three gaps nearly lined up: near-dark, the beam about to pass.
      // The gaps sit just outside alignment tolerance on purpose, so the
      // shot holds this moment instead of tipping into the breathing cue.
      rings[0].angle = 0.12;
      rings[1].angle = -0.10;
      rings[2].angle = 0.09;
      state.selected = 0;
      state.beamOn = true;
      applyAlignment(state, 3);
      // The gaps sit just inside tolerance, so they settle to the top
      // and the beam passes through to the moon.
      dimmer.level = 3;
      dimmer.target = 3;
      hum.level = 3;
      hum.target = 3;
      break;
    }
    case 'breath': {
      // The closing cue: every ring settled, beam on, mid-breath.
      for (const ring of rings) ring.angle = 0;
      state.selected = 0;
      state.beamOn = true;
      applyAlignment(state, 3);
      dimmer.level = 3;
      dimmer.target = 3;
      hum.level = 3;
      hum.target = 3;
      breathing.active = true;
      breathing.done = false;
      breathing.cycle = 1;
      breathing.phase = 'in';
      breathing.phaseElapsed = 2;
      breathing.swell = 0.5;
      break;
    }
    default:
      // No shot requested: leave the opening state alone.
      break;
  }
}

function applyAlignment(state, count) {
  const { rings, dimmer, hum } = state;
  const aligned = refreshAlignment(rings);
  void count;
  void aligned;
  // Settle whatever is aligned, then drive the dimmer and hum from the
  // count the shot wants, so the picture matches the intended moment.
  settleAligned(rings);
  const actual = refreshAlignment(rings);
  setDimTarget(dimmer, actual);
  setHumTarget(hum, actual);
  dimmer.level = actual;
  hum.level = actual;
  // Tell the frame loop this count is already seen, so a shot never
  // re-triggers the all-aligned transition on its first frame.
  state.alignedCount = actual;
}

// Kept for the dossier's outline: the shots this game supports.
export const SHOT_NAMES = ['start', 'mid', 'end', 'breath'];
export const SHOT_COUNT = BREATH_CYCLES;
