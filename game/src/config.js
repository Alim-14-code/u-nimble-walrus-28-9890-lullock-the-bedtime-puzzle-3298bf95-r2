// config.js — palette, timing and ring geometry for Moon Rings.
// One calm, low-contrast indigo world that stays readable as it darkens.

export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 800;
export const CENTER_X = CANVAS_WIDTH / 2;
export const CENTER_Y = 400;

// The moonbeam always points straight up: gap angle 0 means "gap at the top".
export const GAP_TARGET_ANGLE = -Math.PI / 2;

// How close a gap must sit to the top before its ring counts as aligned.
export const ALIGN_TOLERANCE = 0.07; // radians, about 4 degrees

// Gentle turning: holding a key never spins a ring faster than this.
export const KEY_TURN_RATE = 0.45; // radians per second
// Dragging follows the pointer, but each frame's step is capped so a
// fling can never whip a ring around.
export const DRAG_STEP_CAP = 0.12; // radians per frame

export const RINGS = [
  { name: 'ember',  radius: 150, width: 26, gap: 0.62, startAngle: 2.10, color: '#b7a6e8' },
  { name: 'lantern', radius: 215, width: 26, gap: 0.55, startAngle: -1.35, color: '#8fa3dd' },
  { name: 'dusk',   radius: 280, width: 26, gap: 0.48, startAngle: 0.85,  color: '#6f7fc4' },
];

export const MOON_RADIUS = 96;

// Sky brightness per aligned-ring count: 0 = opening light, 3 = near-dark.
export const SKY_STEPS = [
  { skyTop: '#2c2c55', skyBottom: '#191932', stars: 0.85, moon: 1.0 },
  { skyTop: '#242449', skyBottom: '#14142a', stars: 0.70, moon: 1.0 },
  { skyTop: '#1b1b3a', skyBottom: '#0f0f22', stars: 0.55, moon: 1.0 },
  { skyTop: '#12122a', skyBottom: '#0a0a18', stars: 0.40, moon: 1.15 },
];

// How fast the sky eases between dim steps (per second).
export const DIM_EASE_RATE = 0.6;

// Hum volume per aligned-ring count: it quiets one step per aligned ring.
export const HUM_LEVELS = [0.05, 0.036, 0.022, 0.010];

// Breathing cue: slow breaths in and out, three times, then goodnight.
export const BREATH_IN_SECONDS = 4;
export const BREATH_OUT_SECONDS = 6;
export const BREATH_CYCLES = 3;

export const PALETTE = {
  text: '#e8e4f5',
  textDim: '#b9b3d6',
  hint: '#8f89b5',
  beam: '#f4e9c8',
  moonFace: '#2a2a4a',
  star: '#d9d4f0',
};
